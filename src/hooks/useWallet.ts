import { useCallback, useEffect } from 'react'
import { useAppStore, selectWallet } from '@/store/useAppStore'
import {
  requestAccounts,
  getChainId,
  getBalance,
  onAccountsChanged,
  onChainChanged,
} from '@/lib/wallet'

export function useWallet() {
  const wallet = useAppStore(selectWallet)
  const setWallet = useAppStore((s) => s.setWallet)
  const disconnect = useAppStore((s) => s.disconnectWallet)

  const connect = useCallback(async () => {
    try {
      setWallet({ status: 'connecting' })
      const accounts = await requestAccounts()
      if (!accounts.length) throw new Error('No accounts returned')

      const chainId = await getChainId()
      const balance = await getBalance(accounts[0], chainId).catch(() => null)

      setWallet({
        address: accounts[0],
        chainId,
        balance,
        status: 'connected',
      })
    } catch (err) {
      console.error('Wallet connect error:', err)
      setWallet({ status: 'error' })
    }
  }, [setWallet])

  // Re-sync balance on demand
  const refreshBalance = useCallback(async () => {
    if (!wallet.address || !wallet.chainId) return
    const balance = await getBalance(wallet.address, wallet.chainId).catch(() => null)
    setWallet({ balance })
  }, [wallet.address, wallet.chainId, setWallet])

  // Subscribe to metamask events
  useEffect(() => {
    const unsubAccounts = onAccountsChanged((accounts) => {
      if (!accounts.length) {
        disconnect()
      } else {
        setWallet({ address: accounts[0] })
      }
    })

    const unsubChain = onChainChanged((chainIdHex) => {
      setWallet({ chainId: parseInt(chainIdHex, 16) })
    })

    return () => {
      unsubAccounts()
      unsubChain()
    }
  }, [setWallet, disconnect])

  return {
    wallet,
    connect,
    disconnect,
    refreshBalance,
    isConnected: wallet.status === 'connected',
    isConnecting: wallet.status === 'connecting',
    hasWallet: typeof window !== 'undefined' && !!window.ethereum,
  }
}
