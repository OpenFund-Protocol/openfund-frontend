import type {
  FundingStream,
  Contributor,
  Project,
  PayoutRecord,
  Milestone,
  RevenueDataPoint,
  CreateStreamPayload,
  ApiResponse,
  PaginatedResponse,
} from '@/types'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1'

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('auth_token')
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }))
    throw new ApiError(body.message ?? 'Request failed', res.status)
  }

  const data = await res.json()
  return { data, status: res.status }
}

// ── Projects ──────────────────────────────────────────────────────────────────

export const projectsApi = {
  list(): Promise<ApiResponse<PaginatedResponse<Project>>> {
    return request('/projects')
  },

  get(id: string): Promise<ApiResponse<Project>> {
    return request(`/projects/${id}`)
  },

  create(payload: Partial<Project>): Promise<ApiResponse<Project>> {
    return request('/projects', { method: 'POST', body: JSON.stringify(payload) })
  },

  update(id: string, payload: Partial<Project>): Promise<ApiResponse<Project>> {
    return request(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },
}

// ── Funding Streams ───────────────────────────────────────────────────────────

export const streamsApi = {
  list(projectId?: string): Promise<ApiResponse<PaginatedResponse<FundingStream>>> {
    const qs = projectId ? `?projectId=${projectId}` : ''
    return request(`/streams${qs}`)
  },

  get(id: string): Promise<ApiResponse<FundingStream>> {
    return request(`/streams/${id}`)
  },

  create(payload: CreateStreamPayload): Promise<ApiResponse<FundingStream>> {
    return request('/streams', { method: 'POST', body: JSON.stringify(payload) })
  },

  pause(id: string): Promise<ApiResponse<FundingStream>> {
    return request(`/streams/${id}/pause`, { method: 'POST' })
  },

  resume(id: string): Promise<ApiResponse<FundingStream>> {
    return request(`/streams/${id}/resume`, { method: 'POST' })
  },
}

// ── Contributors ──────────────────────────────────────────────────────────────

export const contributorsApi = {
  list(projectId: string): Promise<ApiResponse<PaginatedResponse<Contributor>>> {
    return request(`/projects/${projectId}/contributors`)
  },

  get(address: string): Promise<ApiResponse<Contributor>> {
    return request(`/contributors/${address}`)
  },

  claimFunds(address: string): Promise<ApiResponse<{ txHash: string }>> {
    return request(`/contributors/${address}/claim`, { method: 'POST' })
  },
}

// ── Payouts ───────────────────────────────────────────────────────────────────

export const payoutsApi = {
  list(streamId?: string): Promise<ApiResponse<PaginatedResponse<PayoutRecord>>> {
    const qs = streamId ? `?streamId=${streamId}` : ''
    return request(`/payouts${qs}`)
  },

  get(id: string): Promise<ApiResponse<PayoutRecord>> {
    return request(`/payouts/${id}`)
  },
}

// ── Milestones ────────────────────────────────────────────────────────────────

export const milestonesApi = {
  list(projectId: string): Promise<ApiResponse<Milestone[]>> {
    return request(`/projects/${projectId}/milestones`)
  },

  complete(id: string): Promise<ApiResponse<Milestone>> {
    return request(`/milestones/${id}/complete`, { method: 'POST' })
  },
}

// ── Analytics ─────────────────────────────────────────────────────────────────

export const analyticsApi = {
  revenue(projectId: string, months = 6): Promise<ApiResponse<RevenueDataPoint[]>> {
    return request(`/analytics/revenue?projectId=${projectId}&months=${months}`)
  },

  summary(address: string): Promise<
    ApiResponse<{
      totalEarned: string
      claimable: string
      activeStreams: number
      projectsSupported: number
    }>
  > {
    return request(`/analytics/summary?address=${address}`)
  },
}
