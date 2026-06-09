import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderOpen,
  Plus,
  Users,
  Settings,
  Activity,
  ChevronLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store/useAppStore'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, exact: true },
  { label: 'Projects', to: '/projects', icon: FolderOpen },
  { label: 'Create Stream', to: '/create-stream', icon: Plus },
  { label: 'Earnings', to: '/contributor', icon: Users },
  { label: 'Activity', to: '/activity', icon: Activity },
]

export function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useAppStore()
  const location = useLocation()

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-[#080d1a] border-r border-white/[0.06] transition-all duration-200 ease-in-out shrink-0',
        sidebarOpen ? 'w-56' : 'w-16',
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center h-16 border-b border-white/[0.06] px-4 gap-3', !sidebarOpen && 'justify-center px-0')}>
        <div className="size-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
          <span className="text-emerald-400 font-bold text-sm">OF</span>
        </div>
        {sidebarOpen && (
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-white leading-none">OpenFund</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Protocol</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {NAV_ITEMS.map(({ label, to, icon: Icon, exact }) => {
          const isActive = exact
            ? location.pathname === to
            : location.pathname.startsWith(to)

          return (
            <NavLink
              key={to}
              to={to}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-100',
                sidebarOpen ? 'w-full' : 'w-10 justify-center',
                isActive
                  ? 'bg-emerald-500/10 text-emerald-400 font-medium'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200',
              )}
              title={!sidebarOpen ? label : undefined}
            >
              <Icon className="size-4 shrink-0" />
              {sidebarOpen && <span>{label}</span>}
              {isActive && sidebarOpen && (
                <span className="ml-auto size-1.5 rounded-full bg-emerald-400" />
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-2 py-3 border-t border-white/[0.06] space-y-0.5">
        <NavLink
          to="/settings"
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 transition',
            sidebarOpen ? 'w-full' : 'w-10 justify-center',
          )}
          title={!sidebarOpen ? 'Settings' : undefined}
        >
          <Settings className="size-4 shrink-0" />
          {sidebarOpen && <span>Settings</span>}
        </NavLink>

        <button
          onClick={toggleSidebar}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-500 hover:bg-white/[0.04] hover:text-slate-300 transition w-full',
            !sidebarOpen && 'justify-center',
          )}
          title={sidebarOpen ? 'Collapse' : 'Expand'}
        >
          <ChevronLeft className={cn('size-4 shrink-0 transition-transform', !sidebarOpen && 'rotate-180')} />
          {sidebarOpen && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </aside>
  )
}
