import { useState } from 'react'
import { Wallet, ChevronDown, LogOut, Copy, ExternalLink, AlertCircle } from 'lucide-react'
import { useWallet } from '@/hooks/useWallet'
import { shortenAddress, copyToClipboard } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

export function ConnectWallet() {
  const { wallet, connect, disconnect, isConnected, isConnecting, hasWallet } = useWallet()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!wallet.address) return
    await copyToClipboard(wallet.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!hasWallet) {
    return (
      <a
        href="https://metamask.io"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-yellow-400 border border-yellow-500/20 bg-yellow-500/5 hover:bg-yellow-500/10 transition"
      >
        <AlertCircle className="size-3.5" />
        Install Wallet
      </a>
    )
  }

  if (!isConnected) {
    return (
      <Button
        variant="primary"
        size="sm"
        loading={isConnecting}
        icon={<Wallet className="size-3.5" />}
        onClick={connect}
      >
        {isConnecting ? 'Connecting…' : 'Connect Wallet'}
      </Button>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition"
      >
        <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="font-mono text-xs">{shortenAddress(wallet.address!)}</span>
        {wallet.balance && (
          <span className="text-slate-400 text-xs">{wallet.balance} ETH</span>
        )}
        <ChevronDown className={`size-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-60 z-20 rounded-xl border border-white/[0.08] bg-[#0d1526] shadow-2xl p-1 overflow-hidden">
            <div className="px-3 py-2.5 border-b border-white/[0.06] mb-1">
              <p className="text-xs text-slate-500 mb-0.5">Connected</p>
              <p className="font-mono text-xs text-white">{shortenAddress(wallet.address!, 6)}</p>
              {wallet.chainId && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Chain ID: {wallet.chainId}
                </p>
              )}
            </div>

            <button
              onClick={handleCopy}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white rounded-lg transition"
            >
              <Copy className="size-3.5 text-slate-500" />
              {copied ? 'Copied!' : 'Copy address'}
            </button>

            <a
              href={`https://etherscan.io/address/${wallet.address}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white rounded-lg transition"
              onClick={() => setOpen(false)}
            >
              <ExternalLink className="size-3.5 text-slate-500" />
              View on Etherscan
            </a>

            <div className="border-t border-white/[0.06] mt-1 pt-1">
              <button
                onClick={() => { disconnect(); setOpen(false) }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:bg-red-500/5 rounded-lg transition"
              >
                <LogOut className="size-3.5" />
                Disconnect
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
