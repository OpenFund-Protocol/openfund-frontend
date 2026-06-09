import { createPublicClient, createWalletClient, custom, http, formatEther } from 'viem'
import { mainnet, sepolia } from 'viem/chains'

export const SUPPORTED_CHAINS = [mainnet, sepolia] as const
export type SupportedChain = (typeof SUPPORTED_CHAINS)[number]

export function getPublicClient(chainId: number) {
  const chain = SUPPORTED_CHAINS.find((c) => c.id === chainId) ?? mainnet
  return createPublicClient({ chain, transport: http() })
}

export function getWalletClient() {
  if (!window.ethereum) throw new Error('No wallet provider found')
  return createWalletClient({ transport: custom(window.ethereum) })
}

export async function requestAccounts(): Promise<string[]> {
  if (!window.ethereum) throw new Error('MetaMask or compatible wallet not found')
  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
  return accounts as string[]
}

export async function getChainId(): Promise<number> {
  if (!window.ethereum) throw new Error('No wallet provider')
  const chainId = await window.ethereum.request({ method: 'eth_chainId' })
  return parseInt(chainId as string, 16)
}

export async function getBalance(address: string, chainId: number): Promise<string> {
  const client = getPublicClient(chainId)
  const raw = await client.getBalance({ address: address as `0x${string}` })
  return parseFloat(formatEther(raw)).toFixed(4)
}

export function onAccountsChanged(cb: (accounts: string[]) => void) {
  const handler = (...args: unknown[]) => cb(args[0] as string[])
  window.ethereum?.on('accountsChanged', handler)
  return () => window.ethereum?.removeListener('accountsChanged', handler)
}

export function onChainChanged(cb: (chainId: string) => void) {
  const handler = (...args: unknown[]) => cb(args[0] as string)
  window.ethereum?.on('chainChanged', handler)
  return () => window.ethereum?.removeListener('chainChanged', handler)
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, cb: (...args: unknown[]) => void) => void
      removeListener: (event: string, cb: (...args: unknown[]) => void) => void
      isMetaMask?: boolean
    }
  }
}
