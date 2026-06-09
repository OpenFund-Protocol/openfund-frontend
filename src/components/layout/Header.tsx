import { Bell, Search } from 'lucide-react'
import { ConnectWallet } from '@/components/wallet/ConnectWallet'

interface HeaderProps {
  title?: string
  subtitle?: string
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/[0.06] shrink-0 bg-[#080d1a]/80 backdrop-blur-sm sticky top-0 z-10">
      <div>
        {title && <h1 className="text-sm font-semibold text-white">{title}</h1>}
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-3 size-3.5 text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search projects…"
            className="pl-9 pr-3 py-1.5 rounded-lg text-xs text-white placeholder:text-slate-600 bg-white/[0.04] border border-white/[0.06] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/10 w-48 transition"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition">
          <Bell className="size-4" />
          <span className="absolute top-1 right-1 size-1.5 rounded-full bg-emerald-400" />
        </button>

        <ConnectWallet />
      </div>
    </header>
  )
}
