import { useState, useEffect, useCallback } from 'react'
import { streamsApi } from '@/lib/api'
import type { FundingStream } from '@/types'

export function useFundingStreams(projectId?: string) {
  const [streams, setStreams] = useState<FundingStream[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await streamsApi.list(projectId)
      setStreams(res.data.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load streams')
      // Use mock data in development when API is unavailable
      if (import.meta.env.DEV) {
        setStreams(MOCK_STREAMS)
      }
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    fetch()
  }, [fetch])

  const pauseStream = async (id: string) => {
    await streamsApi.pause(id)
    setStreams((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'paused' as const } : s)),
    )
  }

  const resumeStream = async (id: string) => {
    await streamsApi.resume(id)
    setStreams((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'active' as const } : s)),
    )
  }

  return { streams, loading, error, refetch: fetch, pauseStream, resumeStream }
}

const MOCK_STREAMS: FundingStream[] = [
  {
    id: 'stream-1',
    projectId: 'proj-1',
    projectName: 'Viem Core',
    projectSlug: 'viem-core',
    creator: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
    totalFunded: '48.5',
    activeSince: '2024-01-15T00:00:00Z',
    monthlyRate: '2.5',
    currency: 'ETH',
    status: 'active',
    contributorsCount: 12,
    nextPayout: '2025-07-01T00:00:00Z',
  },
  {
    id: 'stream-2',
    projectId: 'proj-2',
    projectName: 'Wagmi Hooks',
    projectSlug: 'wagmi-hooks',
    creator: '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B',
    totalFunded: '120.0',
    activeSince: '2023-08-01T00:00:00Z',
    monthlyRate: '5.0',
    currency: 'ETH',
    status: 'active',
    contributorsCount: 28,
    nextPayout: '2025-07-01T00:00:00Z',
  },
  {
    id: 'stream-3',
    projectId: 'proj-3',
    projectName: 'OpenZeppelin Contracts',
    projectSlug: 'oz-contracts',
    creator: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    totalFunded: '320.75',
    activeSince: '2023-03-10T00:00:00Z',
    monthlyRate: '10.0',
    currency: 'ETH',
    status: 'paused',
    contributorsCount: 45,
    nextPayout: '2025-07-01T00:00:00Z',
  },
  {
    id: 'stream-4',
    projectId: 'proj-4',
    projectName: 'Hardhat Tooling',
    projectSlug: 'hardhat-tooling',
    creator: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
    totalFunded: '85.2',
    activeSince: '2024-03-20T00:00:00Z',
    monthlyRate: '3.0',
    currency: 'ETH',
    status: 'active',
    contributorsCount: 18,
    nextPayout: '2025-07-01T00:00:00Z',
  },
]
