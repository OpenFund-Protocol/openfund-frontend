import { useState } from 'react'
import { ExternalLink, Copy, TrendingUp, Zap, DollarSign, BarChart3, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { useContributor } from '@/hooks/useContributor'
import { useAppStore, selectAddress } from '@/store/useAppStore'
import { ConnectWallet } from '@/components/wallet/ConnectWallet'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { shortenAddress, formatDate, timeAgo, copyToClipboard } from '@/lib/utils'

const STATUS_ICONS = {
  confirmed: CheckCircle2,
  pending: Clock,
  failed: XCircle,
}

const STATUS_COLORS = {
  confirmed: 'text-emerald-400',
  pending: 'text-yellow-400',
  failed: 'text-red-400',
}

export function ContributorPage() {
  const address = useAppStore(selectAddress)
  const { contributor, payouts, summary, loading, claiming, claimFunds } = useContributor(address)
  const [claimModal, setClaimModal] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!address) return
    await copyToClipboard(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!address) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
        <div className="size-16 rounded-full bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
          <DollarSign className="size-7 text-slate-500" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Connect to View Earnings</h2>
          <p className="text-sm text-slate-400 mt-1 max-w-sm">
            Connect your wallet to see your contributor dashboard, claimable funds, and payout history.
          </p>
        </div>
        <ConnectWallet />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-white/[0.03] animate-pulse" />
        ))}
      </div>
    )
  }

  const claimableAmount = parseFloat(summary?.claimable ?? '0')

  return (
    <div className="space-y-6">
      {/* Identity card */}
      <Card glow={claimableAmount > 0}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="size-16 rounded-full bg-gradient-to-br from-emerald-500/20 to-indigo-500/20 border border-white/[0.08] flex items-center justify-center text-2xl font-bold text-white shrink-0">
            {(contributor?.ens ?? address).slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-white">
                {contributor?.ens ?? shortenAddress(address, 6)}
              </h1>
              {contributor?.role && <Badge variant="active">{contributor.role}</Badge>}
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 mt-1 text-xs text-slate-500 hover:text-slate-300 transition"
            >
              <Copy className="size-3" />
              <span className="font-mono">{shortenAddress(address, 8)}</span>
              {copied && <span className="text-emerald-400">Copied!</span>}
            </button>
            {contributor?.joinedAt && (
              <p className="text-xs text-slate-500 mt-0.5">
                Contributor since {formatDate(contributor.joinedAt)}
              </p>
            )}
          </div>

          {claimableAmount > 0 && (
            <div className="shrink-0">
              <p className="text-xs text-slate-500 mb-1">Claimable</p>
              <p className="text-2xl font-bold text-emerald-400 mb-2">
                {claimableAmount.toFixed(4)} ETH
              </p>
              <Button
                variant="primary"
                onClick={() => setClaimModal(true)}
                icon={<DollarSign className="size-4" />}
              >
                Claim Funds
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Earned',
            value: `${parseFloat(summary?.totalEarned ?? '0').toFixed(4)} ETH`,
            icon: TrendingUp,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
          },
          {
            label: 'Claimable',
            value: `${claimableAmount.toFixed(4)} ETH`,
            icon: DollarSign,
            color: 'text-blue-400',
            bg: 'bg-blue-500/10',
          },
          {
            label: 'Active Streams',
            value: String(summary?.activeStreams ?? 0),
            icon: Zap,
            color: 'text-violet-400',
            bg: 'bg-violet-500/10',
          },
          {
            label: 'Projects',
            value: String(summary?.projectsSupported ?? 0),
            icon: BarChart3,
            color: 'text-orange-400',
            bg: 'bg-orange-500/10',
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-slate-500 mb-1">{label}</p>
                <p className="text-lg font-bold text-white tracking-tight">{value}</p>
              </div>
              <div className={`p-2 rounded-lg ${bg}`}>
                <Icon className={`size-4 ${color}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Allocation breakdown */}
      {contributor && (
        <Card>
          <CardHeader>
            <CardTitle>Allocation</CardTitle>
            <Badge variant="active">{contributor.allocation}% share</Badge>
          </CardHeader>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                <span>Your share</span>
                <span>{contributor.allocation}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${contributor.allocation}%` }}
                />
              </div>
            </div>
            <div className="pt-2 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500 mb-0.5">Monthly Yield</p>
                <p className="font-mono text-white">
                  {((2.5 * contributor.allocation) / 100).toFixed(4)} ETH
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5">Next Payout</p>
                <p className="text-white">July 1, 2025</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5">Streams</p>
                <p className="text-white">{summary?.activeStreams ?? 0} active</p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Payout history */}
      <Card padding="none">
        <div className="p-6 pb-4">
          <h3 className="text-sm font-semibold text-white">Payout History</h3>
          <p className="text-xs text-slate-500 mt-0.5">{payouts.length} transactions</p>
        </div>

        {payouts.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">No payouts yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-y border-white/[0.06]">
                  {['Tx Hash', 'Amount', 'Stream', 'Date', 'Status'].map((col) => (
                    <th key={col} className="px-6 py-2.5 text-xs font-medium text-slate-500 first:pl-6 last:pr-6">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payouts.map((p) => {
                  const StatusIcon = STATUS_ICONS[p.status]
                  const statusColor = STATUS_COLORS[p.status]
                  return (
                    <tr key={p.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition">
                      <td className="px-6 py-3">
                        <a
                          href={`https://etherscan.io/tx/${p.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-emerald-400 transition"
                        >
                          {p.txHash.slice(0, 10)}…{p.txHash.slice(-6)}
                          <ExternalLink className="size-3 shrink-0" />
                        </a>
                      </td>
                      <td className="px-6 py-3">
                        <span className="font-mono text-sm text-white">
                          {p.amount} {p.currency}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-500">{p.streamId}</td>
                      <td className="px-6 py-3 text-xs text-slate-500">{timeAgo(p.timestamp)}</td>
                      <td className="px-6 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-xs ${statusColor}`}>
                          <StatusIcon className="size-3.5" />
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Claim modal */}
      <Modal
        open={claimModal}
        onClose={() => setClaimModal(false)}
        title="Claim Funds"
        description="Withdraw your claimable balance to your wallet."
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
            <p className="text-xs text-slate-500 mb-1">You are claiming</p>
            <p className="text-3xl font-bold text-emerald-400">
              {claimableAmount.toFixed(4)} ETH
            </p>
            <p className="text-xs text-slate-500 mt-1">
              to <span className="font-mono">{shortenAddress(address, 8)}</span>
            </p>
          </div>

          <p className="text-xs text-slate-500">
            This will initiate an on-chain transaction. Gas fees apply. Ensure your wallet
            is connected to the correct network.
          </p>

          <div className="flex gap-3">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => setClaimModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              loading={claiming}
              onClick={async () => {
                await claimFunds()
                setClaimModal(false)
              }}
            >
              Confirm Claim
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
