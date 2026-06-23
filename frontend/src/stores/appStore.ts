import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AgentConfig {
  maxPositions: number
  riskPerTrade: number
  maxDrawdown: number
  enableSpot: boolean
  enablePerps: boolean
  tradingPairs: string[]
  leverage: number
  stopLossPercent: number
  takeProfitPercent: number
}

interface ApiKeys {
  bitgetApiKey: string
  bitgetSecretKey: string
  bitgetPassphrase: string
  anthropicApiKey: string
  newsApiKey: string
}

interface AppState {
  isOnboarded: boolean
  agentStatus: 'idle' | 'running' | 'paused' | 'error'
  agentConfig: AgentConfig
  apiKeys: ApiKeys
  paperTrading: boolean
  theme: 'dark'
  sidebarCollapsed: boolean
  setOnboarded: (val: boolean) => void
  setAgentStatus: (status: AppState['agentStatus']) => void
  updateAgentConfig: (config: Partial<AgentConfig>) => void
  updateApiKeys: (keys: Partial<ApiKeys>) => void
  setPaperTrading: (val: boolean) => void
  toggleSidebar: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isOnboarded: false,
      agentStatus: 'idle',
      paperTrading: true,
      theme: 'dark',
      sidebarCollapsed: false,
      agentConfig: {
        maxPositions: 3,
        riskPerTrade: 2,
        maxDrawdown: 10,
        enableSpot: true,
        enablePerps: true,
        tradingPairs: ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT', 'DOGE/USDT'],
        leverage: 3,
        stopLossPercent: 3,
        takeProfitPercent: 6,
      },
      apiKeys: {
        bitgetApiKey: '',
        bitgetSecretKey: '',
        bitgetPassphrase: '',
        anthropicApiKey: '',
        newsApiKey: '',
      },
      setOnboarded: (val) => set({ isOnboarded: val }),
      setAgentStatus: (status) => set({ agentStatus: status }),
      updateAgentConfig: (config) =>
        set((s) => ({ agentConfig: { ...s.agentConfig, ...config } })),
      updateApiKeys: (keys) =>
        set((s) => ({ apiKeys: { ...s.apiKeys, ...keys } })),
      setPaperTrading: (val) => set({ paperTrading: val }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    }),
    {
      name: 'tradar-app',
      partialize: (state) => ({
        isOnboarded: state.isOnboarded,
        agentConfig: state.agentConfig,
        apiKeys: state.apiKeys,
        paperTrading: state.paperTrading,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
)
