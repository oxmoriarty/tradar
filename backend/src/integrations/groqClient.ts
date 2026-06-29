import Groq from 'groq-sdk'
import { logger } from '../utils/logger'

let _client: Groq | null = null

function getClient(): Groq {
  if (!_client) {
    const key = process.env.GROQ_API_KEY
    if (!key) throw new Error('GROQ_API_KEY not set in environment')
    _client = new Groq({ apiKey: key })
  }
  return _client
}

// Model tiers — use smaller/faster model for autonomous cycles to save token budget
// llama-3.1-8b-instant: 500K tokens/day free, very fast
// llama-3.3-70b-versatile: 100K tokens/day free, smarter
export const MODEL_FAST = 'llama-3.1-8b-instant'
export const MODEL_SMART = 'llama-3.3-70b-versatile'

// Non-streaming completion — returns text
export async function groqChat(
  messages: Groq.Chat.ChatCompletionMessageParam[],
  opts: { temperature?: number; maxTokens?: number; model?: string } = {},
): Promise<string> {
  const client = getClient()
  const model = opts.model ?? MODEL_FAST  // default to fast for autonomous decisions
  try {
    const completion = await client.chat.completions.create({
      model,
      messages,
      temperature: opts.temperature ?? 0.3,
      max_tokens: opts.maxTokens ?? 600,
    })
    return completion.choices[0]?.message?.content ?? ''
  } catch (err: any) {
    // If rate limited on primary model, try the other one
    if (err?.status === 429 && model === MODEL_SMART) {
      logger.warn('Rate limit on 70B model, falling back to 8B instant')
      return groqChat(messages, { ...opts, model: MODEL_FAST })
    }
    if (err?.status === 429 && model === MODEL_FAST) {
      logger.warn('Rate limit on 8B model too — daily limit reached')
      throw new Error('Daily token limit reached. Resets at midnight UTC. Using rule-based fallback.')
    }
    throw err
  }
}

// Streaming completion — yields text chunks
export async function* groqStream(
  messages: Groq.Chat.ChatCompletionMessageParam[],
  opts: { temperature?: number; maxTokens?: number; model?: string } = {},
): AsyncGenerator<string> {
  const client = getClient()
  const model = opts.model ?? MODEL_SMART  // use smart model for copilot chat
  try {
    const stream = await client.chat.completions.create({
      model,
      messages,
      temperature: opts.temperature ?? 0.5,
      max_tokens: opts.maxTokens ?? 1200,  // reduced to conserve tokens
      stream: true,
    })
    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content
      if (text) yield text
    }
  } catch (err: any) {
    if (err?.status === 429) {
      yield '\n\n⚠️ Daily token limit reached on Groq free tier (resets midnight UTC). Consider upgrading at console.groq.com or wait until tomorrow.'
      return
    }
    throw err
  }
}

export function parseJsonResponse<T>(raw: string, fallback: T): T {
  try {
    const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    // Handle cases where LLM adds text before/after JSON
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as T
    return JSON.parse(cleaned) as T
  } catch {
    logger.warn(`Failed to parse LLM JSON: ${raw.slice(0, 200)}`)
    return fallback
  }
}

export function isGroqAvailable(): boolean {
  return !!process.env.GROQ_API_KEY
}
