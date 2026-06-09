import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WalletState, FundingStream, Project } from '@/types'

interface AppState {
  wallet: WalletState
  recentProjects: Project[]
  activeStreamId: string | null
  sidebarOpen: boolean

  setWallet: (wallet: Partial<WalletState>) => void
  disconnectWallet: () => void
  setActiveStream: (id: string | null) => void
  addRecentProject: (project: Project) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

const DEFAULT_WALLET: WalletState = {
  address: null,
  chainId: null,
  balance: null,
  status: 'disconnected',
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      wallet: DEFAULT_WALLET,
      recentProjects: [],
      activeStreamId: null,
      sidebarOpen: true,

      setWallet: (wallet) =>
        set((state) => ({ wallet: { ...state.wallet, ...wallet } })),

      disconnectWallet: () =>
        set({ wallet: DEFAULT_WALLET }),

      setActiveStream: (id) => set({ activeStreamId: id }),

      addRecentProject: (project) =>
        set((state) => ({
          recentProjects: [
            project,
            ...state.recentProjects.filter((p) => p.id !== project.id),
          ].slice(0, 5),
        })),

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: 'openfund-app',
      partialize: (state) => ({
        wallet: state.wallet,
        recentProjects: state.recentProjects,
      }),
    },
  ),
)

// ── Derived selectors ─────────────────────────────────────────────────────────

export const selectWallet = (s: AppState) => s.wallet
export const selectIsConnected = (s: AppState) => s.wallet.status === 'connected'
export const selectAddress = (s: AppState) => s.wallet.address

// ── Streams slice (local UI state) ────────────────────────────────────────────

interface StreamsSlice {
  streams: FundingStream[]
  streamsLoading: boolean
  setStreams: (streams: FundingStream[]) => void
  setStreamsLoading: (loading: boolean) => void
}

export const useStreamsStore = create<StreamsSlice>((set) => ({
  streams: [],
  streamsLoading: false,
  setStreams: (streams) => set({ streams }),
  setStreamsLoading: (loading) => set({ streamsLoading: loading }),
}))
