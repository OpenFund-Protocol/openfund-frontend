import { ExternalLink, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { timeAgo } from '@/lib/utils'

const ACTIVITY_FEED = [
  { id: '1', type: 'payout', message: 'Payout sent to alice.eth', amount: '0.375 ETH', project: 'Viem Core', timestamp: '2025-06-01T10:00:00Z', status: 'confirmed', txHash: '0xabc123' },
  { id: '2', type: 'stream_created', message: 'New funding stream created', project: 'Wagmi Hooks', timestamp: '2025-05-28T14:30:00Z', status: 'confirmed', txHash: '0xdef456' },
  { id: '3', type: 'milestone', message: 'Milestone "v1.21 Stable" completed', project: 'Viem Core', timestamp: '2025-05-20T09:15:00Z', status: 'confirmed', txHash: '0x789abc' },
  { id: '4', type: 'payout', message: 'Payout sent to 3 recipients', amount: '2.5 ETH', project: 'Viem Core', timestamp: '2025-05-01T10:00:00Z', status: 'confirmed', txHash: '0xaabbcc' },
  { id: '5', type: 'payout', message: 'Payout failed — insufficient balance', amount: '0.75 ETH', project: 'Hardhat Tooling', timestamp: '2025-04-15T08:00:00Z', status: 'failed', txHash: '0xfailed1' },
  { id: '6', type: 'stream_paused', message: 'Stream paused by owner', project: 'OpenZeppelin', timestamp: '2025-04-10T16:00:00Z', status: 'confirmed', txHash: '0xpause1' },
  { id: '7', type: 'payout', message: 'Payout pending confirmation', amount: '1.25 ETH', project: 'Wagmi Hooks', timestamp: '2025-06-08T12:00:00Z', status: 'pending', txHash: '0xpend123' },
]

const TYPE_BADGES: Record<string, { label: string; variant: 'active' | 'default' | 'paused' | 'pending' }> = {
  payout: { label: 'Payout', variant: 'active' },
  stream_created: { label: 'Stream', variant: 'default' },
  stream_paused: { label: 'Paused', variant: 'paused' },
  milestone: { label: 'Milestone', variant: 'default' },
}

const STATUS_ICON = {
  confirmed: <CheckCircle2 className="size-4 text-emerald-400" />,
  pending: <Clock className="size-4 text-yellow-400" />,
  failed: <XCircle className="size-4 text-red-400" />,
}

export function ActivityPage() {
  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Activity</h1>
        <p className="text-sm text-slate-400 mt-1">On-chain events across all your projects</p>
      </div>

      <Card padding="none">
        <div className="divide-y divide-white/[0.04]">
          {ACTIVITY_FEED.map((item) => {
            const badge = TYPE_BADGES[item.type] ?? { label: item.type, variant: 'default' as const }
            return (
              <div key={item.id} className="flex items-start gap-4 px-6 py-4 hover:bg-white/[0.02] transition">
                <div className="mt-0.5 shrink-0">
                  {STATUS_ICON[item.status as keyof typeof STATUS_ICON]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm text-white">{item.message}</p>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    {item.amount && (
                      <span className="text-xs font-mono text-emerald-400">{item.amount}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-slate-500">{item.project}</span>
                    <span className="text-xs text-slate-600">·</span>
                    <span className="text-xs text-slate-500">{timeAgo(item.timestamp)}</span>
                  </div>
                </div>
                <a
                  href={`https://etherscan.io/tx/${item.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 p-1.5 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/5 transition"
                  title="View on Etherscan"
                >
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
