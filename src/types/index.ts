export type WalletStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface WalletState {
  address: string | null
  chainId: number | null
  balance: string | null
  status: WalletStatus
}

export interface FundingStream {
  id: string
  projectId: string
  projectName: string
  projectSlug: string
  creator: string
  totalFunded: string
  activeSince: string
  monthlyRate: string
  currency: string
  status: 'active' | 'paused' | 'completed'
  contributorsCount: number
  nextPayout: string
}

export interface Contributor {
  id: string
  address: string
  ens?: string
  avatar?: string
  projectId: string
  allocation: number
  totalEarned: string
  claimable: string
  joinedAt: string
  role: string
}

export interface Milestone {
  id: string
  projectId: string
  title: string
  description: string
  targetDate: string
  completedAt?: string
  fundingLocked: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
}

export interface PayoutRecord {
  id: string
  streamId: string
  recipient: string
  amount: string
  currency: string
  txHash: string
  timestamp: string
  status: 'pending' | 'confirmed' | 'failed'
}

export interface Project {
  id: string
  name: string
  slug: string
  description: string
  logo?: string
  owner: string
  createdAt: string
  totalFunding: string
  activeStreams: number
  contributorsCount: number
  githubUrl?: string
  websiteUrl?: string
  tags: string[]
}

export interface RevenueDataPoint {
  month: string
  inflow: number
  outflow: number
  net: number
}

export interface StreamSplit {
  address: string
  percentage: number
  label?: string
}

export interface CreateStreamPayload {
  projectId: string
  monthlyRate: string
  currency: string
  splits: StreamSplit[]
  startDate: string
  durationMonths: number
  milestones: Omit<Milestone, 'id' | 'projectId' | 'completedAt'>[]
}

export interface ApiResponse<T> {
  data: T
  error?: string
  status: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
