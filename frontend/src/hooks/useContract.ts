import { useCallback, useState } from 'react'
import {
  Contract,
  TransactionBuilder,
  BASE_FEE,
  nativeToScVal,
  scValToNative,
  rpc as SorobanRpc,
} from '@stellar/stellar-sdk'
import { CONTRACT_ID, NETWORK_PASSPHRASE, RPC_URL } from '../config'

// ─── Types ───────────────────────────────────────────────────────────────────

export type TxStatus = 'idle' | 'building' | 'signing' | 'submitting' | 'success' | 'error'

export interface ContractState {
  status: TxStatus
  txHash: string | null
  error: string | null
}

export interface UseContract extends ContractState {
  buyAndEarn: (
    publicKey: string,
    quantity: number,
    signTx: (xdr: string) => Promise<string>,
  ) => Promise<void>
  reset: () => void
}

// ─── Server ───────────────────────────────────────────────────────────────────

const server = new SorobanRpc.Server(RPC_URL)
const contract = new Contract(CONTRACT_ID)

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useContract(): UseContract {
  const [state, setState] = useState<ContractState>({
    status: 'idle',
    txHash: null,
    error: null,
  })

  const buyAndEarn = useCallback(
    async (
      publicKey: string,
      quantity: number,
      signTx: (xdr: string) => Promise<string>,
    ) => {
      setState({ status: 'building', txHash: null, error: null })

      try {
        // 1. Build the contract call operation
        const operation = contract.call(
          'buy_and_earn',
          nativeToScVal(publicKey, { type: 'address' }),
          nativeToScVal(quantity, { type: 'u32' }),
        )

        // 2. Fetch source account
        const account = await server.getAccount(publicKey)

        // 3. Build transaction
        const tx = new TransactionBuilder(account, {
          fee: BASE_FEE,
          networkPassphrase: NETWORK_PASSPHRASE,
        })
          .addOperation(operation)
          .setTimeout(30)
          .build()

        // 4. Simulate to get footprint + auth entries
        const simResult = await server.simulateTransaction(tx)

        if (SorobanRpc.Api.isSimulationError(simResult)) {
          throw new Error(`Simulation failed: ${simResult.error}`)
        }

        // 5. Assemble transaction (injects footprint and auth)
        const assembled = SorobanRpc.assembleTransaction(
          tx,
          simResult,
        ).build()

        // 6. Sign with Freighter
        setState(s => ({ ...s, status: 'signing' }))
        const signedXdr = await signTx(assembled.toXDR())

        // 7. Submit
        setState(s => ({ ...s, status: 'submitting' }))
        const submitted = await server.sendTransaction(
          TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE),
        )

        if (submitted.status === 'ERROR') {
          throw new Error(`Submit failed: ${JSON.stringify(submitted.errorResult)}`)
        }

        // 8. Poll for confirmation
        let txResult = await server.getTransaction(submitted.hash)
        let attempts = 0
        while (
          txResult.status === SorobanRpc.Api.GetTransactionStatus.NOT_FOUND &&
          attempts < 10
        ) {
          await new Promise(r => setTimeout(r, 2000))
          txResult = await server.getTransaction(submitted.hash)
          attempts++
        }

        if (txResult.status === SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
          const returnVal = txResult.returnValue
          const orderId = returnVal ? scValToNative(returnVal) : null
          setState({
            status: 'success',
            txHash: submitted.hash,
            error: null,
          })
          console.log('Order ID:', orderId)
        } else {
          throw new Error(`Transaction failed: ${txResult.status}`)
        }
      } catch (err) {
        setState({
          status: 'error',
          txHash: null,
          error: err instanceof Error ? err.message : String(err),
        })
      }
    },
    [],
  )

  const reset = useCallback(() => {
    setState({ status: 'idle', txHash: null, error: null })
  }, [])

  return { ...state, buyAndEarn, reset }
}
