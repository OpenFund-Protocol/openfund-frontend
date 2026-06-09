import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, TrendingUp, Zap, Users, DollarSign, Pause, Play, ExternalLink } from 'lucide-react'
import { useFundingStreams } from '@/hooks/useFundingStreams'
import { useProject } from '@/hooks/useProject'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { RevenueChart } from '@/components/charts/RevenueChart'
import { formatDate, shortenAddress, timeAgo } from '@/lib/utils'
import type { FundingStream } from '@/types'

const STAT_CARDS = [
  {
    label: 'Total Funded',
    value: '574.45 ETH',
    change: '+12.3%',
    positive: true,
    icon: DollarSign,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  {
    label: 'Active Streams',
    value: '8',
    change: '+2 this month',
    positive: true,
    icon: Zap,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  {
    label: 'Contributors',
    value: '103',
    change: '+18 this month',
    positive: true,
    icon: Users,
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
  },
  {
    label: 'Monthly Outflow',
    value: '20.5 ETH',
    change: '+8.5% from last month',
    positive: false,
    icon: TrendingUp,
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
  },
]

function StreamRow({ stream, onPause, onResume }: {
  stream: FundingStream
  onPause: (id: string) => void
  onResume: (id: string) => void
}) {
  const [acting, setActing] = useState(false)

  const handleToggle = async () => {
    setActing(true)
    try {
      if (stream.status === 'active') await onPause(stream.id)
      else await onResume(stream.id)
    } finally {
      setActing(false)
    }
  }

  const badgeVariant =
    stream.status === 'active' ? 'active' : stream.status === 'paused' ? 'paused' : 'completed'

  return (
    <tr className="border-b border-white/[0.04] hover:bg-white/[0.02] transition group">
      <td className="py-3 pr-4">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-lg bg-white/5 border border-white/[0.06] flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0">
            {stream.projectName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <Link
              to={`/projects/${stream.projectId}`}
              className="text-sm font-medium text-white hover:text-emerald-400 transition"
            >
              {stream.projectName}
            </Link>
            <p className="text-xs text-slate-500 font-mono">{shortenAddress(stream.creator)}</p>
          </div>
        </div>
      </td>
      <td className="py-3 pr-4">
        <Badge variant={badgeVariant} dot>
          {stream.status}
        </Badge>
      </td>
      <td className="py-3 pr-4 text-sm text-white font-mono">
        {stream.monthlyRate} <span className="text-slate-500">{stream.currency}/mo</span>
      </td>
      <td className="py-3 pr-4 text-sm text-white font-mono">
        {stream.totalFunded} <span className="text-slate-500">{stream.currency}</span>
      </td>
      <td className="py-3 pr-4">
        <span className="text-xs text-slate-500">{stream.contributorsCount} members</span>
      </td>
      <td className="py-3 pr-4 text-xs text-slate-500">{timeAgo(stream.activeSince)}</td>
      <td className="py-3">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
          {stream.status !== 'completed' && (
            <Button
              variant="ghost"
              size="sm"
              loading={acting}
              icon={stream.status === 'active' ? <Pause className="size-3" /> : <Play className="size-3" />}
              onClick={handleToggle}
            />
          )}
          <Link to={`/projects/${stream.projectId}`}>
            <Button variant="ghost" size="sm" icon={<ExternalLink className="size-3" />} />
          </Link>
        </div>
      </td>
    </tr>
  )
}

export function Dashboard() {
  const { streams, loading, pauseStream, resumeStream } = useFundingStreams()
  const { revenue } = useProject('proj-1')

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ label, value, change, positive, icon: Icon, color, bg }) => (
          <Card key={label} glow={label === 'Total Funded'}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-slate-500 mb-1.5">{label}</p>
                <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
                <p className={`text-xs mt-1 ${positive ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {change}
                </p>
              </div>
              <div className={`p-2.5 rounded-lg ${bg}`}>
                <Icon className={`size-4 ${color}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Chart + Quick stats */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Inflow
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-indigo-400" />
                Outflow
              </span>
            </div>
          </CardHeader>
          {revenue.length > 0 ? (
            <RevenueChart data={revenue} />
          ) : (
            <div className="h-[220px] flex items-center justify-center text-slate-600 text-sm">
              No revenue data
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Network Summary</CardTitle>
            <ArrowUpRight className="size-4 text-slate-600" />
          </CardHeader>
          <div className="space-y-4">
            {[
              { label: 'Total Projects Funded', value: '47' },
              { label: 'Avg Stream Duration', value: '8.4 months' },
              { label: 'Payout Success Rate', value: '99.7%' },
              { label: 'Protocol TVL', value: '2,840 ETH' },
              { label: 'Active Networks', value: 'Mainnet, Sepolia' },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{label}</span>
                <span className="text-xs font-medium text-white">{value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Streams table */}
      <Card padding="none">
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Funding Streams</h3>
            <p className="text-xs text-slate-500 mt-0.5">{streams.length} streams total</p>
          </div>
          <Link to="/create-stream">
            <Button variant="primary" size="sm">
              + New Stream
            </Button>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-y border-white/[0.06]">
                {['Project', 'Status', 'Monthly Rate', 'Total Funded', 'Contributors', 'Age', ''].map((col) => (
                  <th key={col} className="px-0 py-2.5 first:pl-6 last:pr-6 text-xs font-medium text-slate-500 pr-4">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="px-6">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.04]">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="py-3 pr-4">
                        <div className="h-4 rounded bg-white/[0.04] animate-pulse w-20" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : streams.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 text-sm">
                    No funding streams found.{' '}
                    <Link to="/create-stream" className="text-emerald-400 hover:underline">
                      Create one
                    </Link>
                  </td>
                </tr>
              ) : (
                streams.map((stream) => (
                  <StreamRow
                    key={stream.id}
                    stream={stream}
                    onPause={pauseStream}
                    onResume={resumeStream}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {streams.length > 0 && (
          <div className="p-4 border-t border-white/[0.04] flex items-center justify-between">
            <span className="text-xs text-slate-500">Showing {streams.length} streams</span>
            <Link to="/projects" className="text-xs text-emerald-400 hover:underline">
              View all projects →
            </Link>
          </div>
        )}
      </Card>

      {/* Recent payouts */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Payouts</CardTitle>
          <span className="text-xs text-slate-500">{formatDate(new Date().toISOString())}</span>
        </CardHeader>
        <div className="space-y-3">
          {streams.slice(0, 3).map((stream) => (
            <div key={stream.id} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-xs font-bold text-emerald-400">
                  {stream.projectName.slice(0, 1)}
                </div>
                <div>
                  <p className="text-sm text-white">{stream.projectName}</p>
                  <p className="text-xs text-slate-500">{stream.contributorsCount} recipients</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-mono text-white">{stream.monthlyRate} {stream.currency}</p>
                <p className="text-xs text-slate-500">{formatDate(stream.nextPayout)}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
