import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AgentGuardrails {
  maxPositions: number
  maxLossPerTrade: number
  maxPortfolioDrawdown: number
  maxLeverage: number
  enableSpot: boolean
  enablePerps: boolean
}

interface ApiKeys {
  bitgetApiKey: string
  bitgetSecretKey: string
  bitgetPassphrase: string
  groqApiKey: string
  cryptoPanicApiKey: string
}

interface AppState {
  isOnboarded: boolean
  agentStatus: 'idle' | 'running' | 'paused' | 'error'
  autonomousMode: boolean          // true = autonomous, false = copilot/interactive
  guardrails: AgentGuardrails
  apiKeys: ApiKeys
  paperTrading: boolean
  theme: 'dark' | 'light'
  sidebarCollapsed: boolean
  notificationsEnabled: boolean
  setOnboarded: (val: boolean) => void
  setAgentStatus: (status: AppState['agentStatus']) => void
  setAutonomousMode: (val: boolean) => void
  updateGuardrails: (g: Partial<AgentGuardrails>) => void
  updateApiKeys: (keys: Partial<ApiKeys>) => void
  setPaperTrading: (val: boolean) => void
  toggleSidebar: () => void
  toggleTheme: () => void
  setNotificationsEnabled: (val: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isOnboarded: false,
      agentStatus: 'idle',
      autonomousMode: true,
      paperTrading: true,
      theme: 'dark',
      sidebarCollapsed: false,
      notificationsEnabled: false,
      guardrails: {
        maxPositions: 5,
        maxLossPerTrade: 5,
        maxPortfolioDrawdown: 15,
        maxLeverage: 5,
        enableSpot: true,
        enablePerps: true,
      },
      apiKeys: {
        bitgetApiKey: '',
        bitgetSecretKey: '',
        bitgetPassphrase: '',
        groqApiKey: '',
        cryptoPanicApiKey: '',
      },
      setOnboarded: (val) => set({ isOnboarded: val }),
      setAgentStatus: (status) => set({ agentStatus: status }),
      setAutonomousMode: (val) => set({ autonomousMode: val }),
      updateGuardrails: (g) => set((s) => ({ guardrails: { ...s.guardrails, ...g } })),
      updateApiKeys: (keys) => set((s) => ({ apiKeys: { ...s.apiKeys, ...keys } })),
      setPaperTrading: (val) => set({ paperTrading: val }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setNotificationsEnabled: (val) => set({ notificationsEnabled: val }),
    }),
    {
      name: 'tradar-app',
      partialize: (state) => ({
        isOnboarded: state.isOnboarded,
        autonomousMode: state.autonomousMode,
        guardrails: state.guardrails,
        apiKeys: state.apiKeys,
        paperTrading: state.paperTrading,
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
        notificationsEnabled: state.notificationsEnabled,
      }),
    }
  )
)
