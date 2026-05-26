import { useCallback, useEffect, useState } from 'react'
import {
  getAddress,
  getNetworkDetails,
  isConnected as freighterIsConnected,
  requestAccess,
  signAuthEntry,
  signTransaction,
} from '@stellar/freighter-api'
import { NETWORK_PASSPHRASE } from '../config'

// ─── Types ───────────────────────────────────────────────────────────────────

interface WalletState {
  publicKey: string | null
  network: string | null
  isLoading: boolean
  error: string | null
}

export interface UseWallet extends WalletState {
  /** Derived from !!publicKey — never out of sync */
  isConnected: boolean
  connect: () => Promise<void>
  disconnect: () => void
  signTx: (xdr: string) => Promise<string>
  signEntry: (entryXdr: string) => Promise<string>
}

// ─── Initial state ────────────────────────────────────────────────────────────

const INITIAL_STATE: WalletState = {
  publicKey: null,
  network: null,
  isLoading: false,
  error: null,
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useWallet(): UseWallet {
  const [state, setState] = useState<WalletState>(INITIAL_STATE)

  const setError = useCallback((error: string) =>
    setState(s => ({ ...s, error, isLoading: false })), [])

  // ── Auto-restore session on mount ──────────────────────────────────────────
  useEffect(() => {
    async function restoreSession() {
      try {
        const { isConnected } = await freighterIsConnected()
        if (!isConnected) return

        const { address, error: addrErr } = await getAddress()
        if (addrErr || !address) return

        const { networkPassphrase, error: netErr } = await getNetworkDetails()
        if (netErr || networkPassphrase !== NETWORK_PASSPHRASE) return

        setState({
          publicKey: address,
          network: networkPassphrase,
          isLoading: false,
          error: null,
        })
      } catch {
        // Freighter not installed or unavailable — silent fail
      }
    }

    restoreSession()
  }, [])

  // ── Connect ────────────────────────────────────────────────────────────────
  const connect = useCallback(async () => {
    setState(s => ({ ...s, isLoading: true, error: null }))

    try {
      // 1. Check Freighter extension is installed
      const { isConnected } = await freighterIsConnected()
      if (!isConnected) {
        setError('Freighter not found. Install the browser extension at freighter.app')
        return
      }

      // 2. Request access — returns address directly in v6
      const { address, error: accessErr } = await requestAccess()
      if (accessErr?.message || !address) {
        setError(`Access denied: ${accessErr?.message ?? 'no address returned'}`)
        return
      }

      // 3. Validate network
      const { networkPassphrase, error: netErr } = await getNetworkDetails()
      if (netErr?.message) {
        setError(`Network error: ${netErr.message}`)
        return
      }

      if (networkPassphrase !== NETWORK_PASSPHRASE) {
        setError(
          `Wrong network — switch Freighter to Testnet.\n` +
          `Expected: "${NETWORK_PASSPHRASE}"\n` +
          `Got:      "${networkPassphrase}"`,
        )
        return
      }

      // 4. All good — persist state
      setState({
        publicKey: address,
        network: networkPassphrase,
        isLoading: false,
        error: null,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }, [setError])

  // ── Disconnect ─────────────────────────────────────────────────────────────
  const disconnect = useCallback(() => {
    setState(INITIAL_STATE)
  }, [])

  // ── Sign transaction ───────────────────────────────────────────────────────
  const signTx = useCallback(
    async (xdr: string): Promise<string> => {
      if (!state.publicKey) throw new Error('Wallet not connected')

      const { signedTxXdr, error } = await signTransaction(xdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
        address: state.publicKey,
      })

      if (error?.message) throw new Error(`Sign failed: ${error.message}`)
      return signedTxXdr
    },
    [state.publicKey],
  )

  // ── Sign auth entry ────────────────────────────────────────────────────────
  const signEntry = useCallback(
    async (entryXdr: string): Promise<string> => {
      if (!state.publicKey) throw new Error('Wallet not connected')

      const { signedAuthEntry, error } = await signAuthEntry(entryXdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
        address: state.publicKey,
      })

      if (error?.message || !signedAuthEntry)
        throw new Error(`Sign auth entry failed: ${error?.message ?? 'null result'}`)

      return signedAuthEntry
    },
    [state.publicKey],
  )

  return {
    ...state,
    isConnected: !!state.publicKey, // derived — cannot be out of sync
    connect,
    disconnect,
    signTx,
    signEntry,
  }
}
