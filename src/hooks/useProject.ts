import { useState, useEffect, useCallback } from 'react'
import { projectsApi, milestonesApi, analyticsApi } from '@/lib/api'
import type { Project, Milestone, RevenueDataPoint } from '@/types'

export function useProject(id: string) {
  const [project, setProject] = useState<Project | null>(null)
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [revenue, setRevenue] = useState<RevenueDataPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [projRes, msRes, revRes] = await Promise.allSettled([
        projectsApi.get(id),
        milestonesApi.list(id),
        analyticsApi.revenue(id),
      ])

      if (projRes.status === 'fulfilled') setProject(projRes.value.data)
      if (msRes.status === 'fulfilled') setMilestones(msRes.value.data)
      if (revRes.status === 'fulfilled') setRevenue(revRes.value.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load project')
    } finally {
      if (import.meta.env.DEV) {
        setProject(MOCK_PROJECT)
        setMilestones(MOCK_MILESTONES)
        setRevenue(MOCK_REVENUE)
      }
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetch()
  }, [fetch])

  const completeMilestone = async (milestoneId: string) => {
    await milestonesApi.complete(milestoneId)
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === milestoneId
          ? { ...m, status: 'completed' as const, completedAt: new Date().toISOString() }
          : m,
      ),
    )
  }

  return { project, milestones, revenue, loading, error, refetch: fetch, completeMilestone }
}

const MOCK_PROJECT: Project = {
  id: 'proj-1',
  name: 'Viem Core',
  slug: 'viem-core',
  description: 'TypeScript Interface for Ethereum. Lightweight, composable, and type-safe modules.',
  owner: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  createdAt: '2023-06-01T00:00:00Z',
  totalFunding: '48.5',
  activeStreams: 3,
  contributorsCount: 12,
  githubUrl: 'https://github.com/wevm/viem',
  tags: ['ethereum', 'typescript', 'web3'],
}

const MOCK_MILESTONES: Milestone[] = [
  {
    id: 'ms-1',
    projectId: 'proj-1',
    title: 'v2.0 Release',
    description: 'Full EIP-4844 support and improved tree-shaking',
    targetDate: '2025-08-01T00:00:00Z',
    fundingLocked: '5.0',
    status: 'in_progress',
  },
  {
    id: 'ms-2',
    projectId: 'proj-1',
    title: 'Account Abstraction SDK',
    description: 'ERC-4337 Account Abstraction utilities',
    targetDate: '2025-10-01T00:00:00Z',
    fundingLocked: '8.0',
    status: 'pending',
  },
  {
    id: 'ms-3',
    projectId: 'proj-1',
    title: 'v1.21 Stable',
    description: 'Performance improvements and bug fixes',
    targetDate: '2025-04-01T00:00:00Z',
    completedAt: '2025-03-28T00:00:00Z',
    fundingLocked: '3.0',
    status: 'completed',
  },
]

const MOCK_REVENUE: RevenueDataPoint[] = [
  { month: 'Jan', inflow: 8.2, outflow: 2.5, net: 5.7 },
  { month: 'Feb', inflow: 9.1, outflow: 2.5, net: 6.6 },
  { month: 'Mar', inflow: 7.8, outflow: 2.5, net: 5.3 },
  { month: 'Apr', inflow: 11.4, outflow: 3.0, net: 8.4 },
  { month: 'May', inflow: 10.2, outflow: 3.0, net: 7.2 },
  { month: 'Jun', inflow: 12.5, outflow: 3.0, net: 9.5 },
]
