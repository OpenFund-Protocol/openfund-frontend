import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

interface LayoutProps {
  title?: string
  subtitle?: string
  children?: ReactNode
}

export function Layout({ title, subtitle, children }: LayoutProps) {
  return (
    <div className="flex h-screen bg-[#080d1a] text-white overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header title={title} subtitle={subtitle} />
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
    </div>
  )
}
