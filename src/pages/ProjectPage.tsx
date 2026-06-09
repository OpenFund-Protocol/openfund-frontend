import { useParams, Link } from 'react-router-dom'
import {
  Github,
  Globe,
  Zap,
  CheckCircle2,
  Clock,
  Circle,
  ArrowLeft,
} from 'lucide-react'
import { useProject } from '@/hooks/useProject'
import { useFundingStreams } from '@/hooks/useFundingStreams'
import { contributorsApi } from '@/lib/api'
import { useEffect, useState } from 'react'
import type { Contributor } from '@/types'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { RevenueChart } from '@/components/charts/RevenueChart'
import { formatDate, shortenAddress, timeAgo } from '@/lib/utils'

const MOCK_CONTRIBUTORS: Contributor[] = [
  { id: 'c1', address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', ens: 'alice.eth', projectId: 'proj-1', allocation: 35, totalEarned: '16.975', claimable: '2.5', joinedAt: '2024-01-01T00:00:00Z', role: 'Lead Maintainer' },
  { id: 'c2', address: '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B', ens: 'bob.eth', projectId: 'proj-1', allocation: 25, totalEarned: '12.125', claimable: '1.875', joinedAt: '2024-01-15T00:00:00Z', role: 'Core Dev' },
  { id: 'c3', address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e', projectId: 'proj-1', allocation: 20, totalEarned: '9.7', claimable: '1.5', joinedAt: '2024-02-01T00:00:00Z', role: 'Core Dev' },
  { id: 'c4', address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', projectId: 'proj-1', allocation: 15, totalEarned: '7.275', claimable: '1.125', joinedAt: '2024-03-01T00:00:00Z', role: 'Contributor' },
  { id: 'c5', address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', projectId: 'proj-1', allocation: 5, totalEarned: '2.425', claimable: '0.375', joinedAt: '2024-04-01T00:00:00Z', role: 'Contributor' },
]

const MILESTONE_ICONS = {
  completed: CheckCircle2,
  in_progress: Clock,
  pending: Circle,
  cancelled: Circle,
}

const MILESTONE_COLORS = {
  completed: 'text-emerald-400',
  in_progress: 'text-yellow-400',
  pending: 'text-slate-500',
  cancelled: 'text-red-400',
}

export function ProjectPage() {
  const { id = 'proj-1' } = useParams<{ id: string }>()
  const { project, milestones, revenue, loading, completeMilestone } = useProject(id)
  const { streams } = useFundingStreams(id)
  const [contributors, setContributors] = useState<Contributor[]>([])
  const [tab, setTab] = useState<'contributors' | 'streams' | 'milestones'>('contributors')

  useEffect(() => {
    contributorsApi.list(id)
      .then((r) => setContributors(r.data.items))
      .catch(() => setContributors(MOCK_CONTRIBUTORS))
  }, [id])

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-white/[0.03] animate-pulse" />
        ))}
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <p>Project not found.</p>
        <Link to="/" className="mt-3 text-sm text-emerald-400 hover:underline">← Back to Dashboard</Link>
      </div>
    )
  }

  const activeStream = streams.find((s) => s.status === 'active')

  return (
    <div className="space-y-6">
      {/* Back + Hero */}
      <div>
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 mb-4 transition">
          <ArrowLeft className="size-3.5" /> Back to Dashboard
        </Link>

        <Card glow>
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <div className="size-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-2xl font-bold text-emerald-400 shrink-0">
              {project.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl font-bold text-white">{project.name}</h1>
                <Badge variant="active" dot>Live</Badge>
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="default">{tag}</Badge>
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-400 max-w-2xl">{project.description}</p>

              <div className="flex items-center gap-4 mt-4 flex-wrap">
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition">
                    <Github className="size-3.5" /> GitHub
                  </a>
                )}
                {project.websiteUrl && (
                  <a href={project.websiteUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition">
                    <Globe className="size-3.5" /> Website
                  </a>
                )}
                <span className="text-xs text-slate-500">
                  Owner: <span className="font-mono">{shortenAddress(project.owner)}</span>
                </span>
                <span className="text-xs text-slate-500">Created {formatDate(project.createdAt)}</span>
              </div>
            </div>

            <div className="flex gap-2 shrink-0">
              <Link to="/create-stream">
                <Button variant="primary" size="sm">Fund Project</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Funding', value: `${project.totalFunding} ETH`, icon: '💰' },
          { label: 'Active Streams', value: String(project.activeStreams), icon: '⚡' },
          { label: 'Contributors', value: String(project.contributorsCount), icon: '👥' },
          { label: 'Monthly Rate', value: activeStream ? `${activeStream.monthlyRate} ETH` : '—', icon: '📅' },
        ].map(({ label, value, icon }) => (
          <Card key={label}>
            <p className="text-xl mb-1">{icon}</p>
            <p className="text-xl font-bold text-white">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Funding History</CardTitle>
          <div className="flex gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-emerald-400" /> Inflow</span>
            <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-indigo-400" /> Outflow</span>
          </div>
        </CardHeader>
        {revenue.length > 0 ? (
          <RevenueChart data={revenue} />
        ) : (
          <div className="h-[220px] flex items-center justify-center text-slate-600 text-sm">No data</div>
        )}
      </Card>

      {/* Tabs */}
      <Card padding="none">
        <div className="flex border-b border-white/[0.06] px-6 pt-4">
          {(['contributors', 'streams', 'milestones'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition capitalize -mb-px ${
                tab === t
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {t}
              {t === 'contributors' && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs bg-white/5">
                  {contributors.length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Contributors tab */}
          {tab === 'contributors' && (
            <div className="space-y-1">
              {contributors.map((c) => (
                <div key={c.id} className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-full bg-gradient-to-br from-emerald-500/20 to-indigo-500/20 border border-white/[0.06] flex items-center justify-center text-xs font-bold text-white">
                      {(c.ens ?? c.address).slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <Link to={`/contributor`} className="text-sm font-medium text-white hover:text-emerald-400 transition">
                        {c.ens ?? shortenAddress(c.address)}
                      </Link>
                      <p className="text-xs text-slate-500">{c.role} · joined {timeAgo(c.joinedAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-slate-500 mb-1">Allocation</p>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${c.allocation}%` }} />
                        </div>
                        <span className="text-xs font-medium text-white">{c.allocation}%</span>
                      </div>
                    </div>
                    <div className="text-right hidden sm:block">
                      <p className="text-xs text-slate-500">Earned</p>
                      <p className="text-sm font-mono text-white">{c.totalEarned} ETH</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Claimable</p>
                      <p className="text-sm font-mono text-emerald-400">{c.claimable} ETH</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Streams tab */}
          {tab === 'streams' && (
            <div className="space-y-3">
              {streams.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">No streams for this project.</p>
              ) : (
                streams.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-4 rounded-xl border border-white/[0.06] bg-white/[0.02]">
                    <div>
                      <div className="flex items-center gap-2">
                        <Zap className="size-3.5 text-emerald-400" />
                        <span className="text-sm font-medium text-white">{s.monthlyRate} {s.currency}/mo</span>
                        <Badge variant={s.status === 'active' ? 'active' : 'paused'} dot>{s.status}</Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Since {formatDate(s.activeSince)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-mono text-white">{s.totalFunded} {s.currency}</p>
                      <p className="text-xs text-slate-500">total funded</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Milestones tab */}
          {tab === 'milestones' && (
            <div className="space-y-3">
              {milestones.map((ms) => {
                const Icon = MILESTONE_ICONS[ms.status]
                const color = MILESTONE_COLORS[ms.status]
                return (
                  <div key={ms.id} className="flex items-start gap-4 p-4 rounded-xl border border-white/[0.06] bg-white/[0.02]">
                    <Icon className={`size-5 ${color} mt-0.5 shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-medium text-white">{ms.title}</h4>
                        <Badge
                          variant={
                            ms.status === 'completed' ? 'completed'
                            : ms.status === 'in_progress' ? 'active'
                            : 'pending'
                          }
                        >
                          {ms.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{ms.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                        <span>Target: {formatDate(ms.targetDate)}</span>
                        <span className="text-emerald-400">{ms.fundingLocked} ETH locked</span>
                        {ms.completedAt && <span>Completed: {formatDate(ms.completedAt)}</span>}
                      </div>
                    </div>
                    {ms.status === 'in_progress' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => completeMilestone(ms.id)}
                      >
                        Mark Done
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
