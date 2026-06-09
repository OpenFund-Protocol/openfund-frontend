import { useState, useEffect, useCallback } from 'react'
import { contributorsApi, payoutsApi, analyticsApi } from '@/lib/api'
import type { Contributor, PayoutRecord } from '@/types'

export function useContributor(address: string | null) {
  const [contributor, setContributor] = useState<Contributor | null>(null)
  const [payouts, setPayouts] = useState<PayoutRecord[]>([])
  const [summary, setSummary] = useState<{
    totalEarned: string
    claimable: string
    activeStreams: number
    projectsSupported: number
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [claiming, setClaiming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!address) return
    setLoading(true)
    setError(null)
    try {
      const [contribRes, payoutsRes, summaryRes] = await Promise.allSettled([
        contributorsApi.get(address),
        payoutsApi.list(),
        analyticsApi.summary(address),
      ])

      if (contribRes.status === 'fulfilled') setContributor(contribRes.value.data)
      if (payoutsRes.status === 'fulfilled') setPayouts(payoutsRes.value.data.items)
      if (summaryRes.status === 'fulfilled') setSummary(summaryRes.value.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contributor data')
    } finally {
      if (import.meta.env.DEV) {
        setContributor(MOCK_CONTRIBUTOR(address))
        setPayouts(MOCK_PAYOUTS)
        setSummary(MOCK_SUMMARY)
      }
      setLoading(false)
    }
  }, [address])

  useEffect(() => {
    fetch()
  }, [fetch])

  const claimFunds = async () => {
    if (!address) return
    setClaiming(true)
    try {
      await contributorsApi.claimFunds(address)
      setSummary((prev) => prev ? { ...prev, claimable: '0' } : null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Claim failed')
    } finally {
      setClaiming(false)
    }
  }

  return { contributor, payouts, summary, loading, claiming, error, claimFunds, refetch: fetch }
}

const MOCK_CONTRIBUTOR = (address: string): Contributor => ({
  id: 'contrib-1',
  address,
  ens: 'alice.eth',
  projectId: 'proj-1',
  allocation: 15,
  totalEarned: '7.275',
  claimable: '2.5',
  joinedAt: '2024-02-01T00:00:00Z',
  role: 'Core Maintainer',
})

const MOCK_PAYOUTS: PayoutRecord[] = [
  {
    id: 'pay-1',
    streamId: 'stream-1',
    recipient: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
    amount: '0.375',
    currency: 'ETH',
    txHash: '0xabc123def456abc123def456abc123def456abc123def456abc123def456abc1',
    timestamp: '2025-06-01T00:00:00Z',
    status: 'confirmed',
  },
  {
    id: 'pay-2',
    streamId: 'stream-1',
    recipient: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
    amount: '0.375',
    currency: 'ETH',
    txHash: '0xdef456abc123def456abc123def456abc123def456abc123def456abc123def4',
    timestamp: '2025-05-01T00:00:00Z',
    status: 'confirmed',
  },
  {
    id: 'pay-3',
    streamId: 'stream-2',
    recipient: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
    amount: '0.75',
    currency: 'ETH',
    txHash: '0x789012345678901234567890123456789012345678901234567890123456789',
    timestamp: '2025-05-01T00:00:00Z',
    status: 'confirmed',
  },
]

const MOCK_SUMMARY = {
  totalEarned: '7.275',
  claimable: '2.5',
  activeStreams: 3,
  projectsSupported: 2,
}
