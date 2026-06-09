import { useState } from 'react'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useAppStore, selectWallet } from '@/store/useAppStore'
import { shortenAddress } from '@/lib/utils'

export function SettingsPage() {
  const wallet = useAppStore(selectWallet)
  const [saved, setSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-sm text-slate-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Wallet info */}
      <Card>
        <CardHeader>
          <CardTitle>Wallet</CardTitle>
        </CardHeader>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Status</span>
            <span className={wallet.status === 'connected' ? 'text-emerald-400' : 'text-slate-500'}>
              {wallet.status}
            </span>
          </div>
          {wallet.address && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Address</span>
                <span className="font-mono text-white text-xs">{shortenAddress(wallet.address, 8)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Balance</span>
                <span className="font-mono text-white">{wallet.balance ?? '—'} ETH</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Network</span>
                <span className="text-white">
                  {wallet.chainId === 1 ? 'Ethereum Mainnet' : wallet.chainId === 11155111 ? 'Sepolia Testnet' : `Chain ${wallet.chainId}`}
                </span>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* API config */}
      <Card>
        <CardHeader>
          <CardTitle>API Configuration</CardTitle>
        </CardHeader>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="API Endpoint"
            defaultValue={import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1'}
            hint="Backend API base URL"
          />
          <Input
            label="API Key (optional)"
            type="password"
            placeholder="sk-…"
            hint="Leave blank to use wallet-based auth"
          />
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm">
              {saved ? 'Saved!' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Notification preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          {[
            { label: 'Payout confirmations', description: 'Get notified when a payout is confirmed on-chain' },
            { label: 'Stream status changes', description: 'Alerts for paused or resumed streams' },
            { label: 'Milestone completions', description: 'When a project milestone is marked done' },
          ].map(({ label, description }) => (
            <div key={label} className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-white">{label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{description}</p>
              </div>
              <button
                type="button"
                className="relative mt-0.5 w-9 h-5 rounded-full bg-emerald-500 shrink-0"
              >
                <span className="absolute right-0.5 top-0.5 size-4 rounded-full bg-white shadow" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Danger zone */}
      <Card>
        <CardHeader>
          <CardTitle>Danger Zone</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-xl border border-red-500/10 bg-red-500/[0.03]">
            <div>
              <p className="text-sm text-white">Clear Local Data</p>
              <p className="text-xs text-slate-500 mt-0.5">Remove all cached wallet and project data</p>
            </div>
            <Button variant="danger" size="sm" onClick={() => localStorage.clear()}>
              Clear
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
