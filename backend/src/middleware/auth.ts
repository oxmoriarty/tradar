import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { getUserById } from '../db/userRepository'

export interface AuthRequest extends Request {
  userId?: string
  userEmail?: string
}

const JWT_SECRET = process.env.JWT_SECRET || 'tradar_dev_secret_change_in_production'

export function generateToken(userId: string, email: string): string {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

export function verifyToken(token: string): { userId: string; email: string } | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any
    return { userId: payload.userId, email: payload.email }
  } catch {
    return null
  }
}

// Middleware: require valid JWT in Authorization header
export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  const token = authHeader.slice(7)
  const payload = verifyToken(token)
  if (!payload) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }

  // Verify user still exists
  const user = getUserById(payload.userId)
  if (!user) {
    return res.status(401).json({ error: 'User not found' })
  }

  req.userId = payload.userId
  req.userEmail = payload.email
  next()
}

// Socket.IO auth: extract userId from handshake token
export function authenticateSocket(token: string): string | null {
  const payload = verifyToken(token)
  return payload?.userId ?? null
}
