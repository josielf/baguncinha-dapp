import { useState } from 'react'
import { CONTRACT_ID, NETWORK_PASSPHRASE, RPC_URL } from './config'
import { useWallet } from './hooks/useWallet'
import { useContract } from './hooks/useContract'

// ─── Price helpers ────────────────────────────────────────────────────────────

const PRICE_PER_UNIT = 100 // XLM
const totalPrice = (qty: number) => qty * PRICE_PER_UNIT

// ─── App ──────────────────────────────────────────────────────────────────────

function App() {
  const wallet = useWallet()
  const contract = useContract()
  const [quantity, setQuantity] = useState(1)

  const handleBuy = async () => {
    if (!wallet.publicKey) return
    await contract.buyAndEarn(wallet.publicKey, quantity, wallet.signTx)
  }

  const isBuying = ['building', 'signing', 'submitting'].includes(contract.status)

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-8">
      <div className="max-w-lg w-full space-y-6">

        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">🍡 Baguncinha</h1>
          <p className="text-gray-400 text-sm">Stellar Testnet DApp</p>
        </div>

        {/* Wallet */}
        <Section title="Wallet">
          {wallet.isConnected && wallet.publicKey ? (
            <div className="space-y-3">
              <InfoRow label="Address" value={wallet.publicKey} mono />
              <InfoRow label="Network" value={wallet.network ?? '—'} />
              <button
                onClick={wallet.disconnect}
                className="w-full py-3 rounded-xl bg-red-700 hover:bg-red-600
                           text-white font-semibold transition-colors text-sm"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={wallet.connect}
              disabled={wallet.isLoading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500
                         disabled:opacity-40 disabled:cursor-not-allowed
                         text-white font-semibold transition-colors"
            >
              {wallet.isLoading ? 'Connecting…' : 'Connect Freighter'}
            </button>
          )}
          {wallet.error && <ErrorBox message={wallet.error} />}
        </Section>

        {/* Actions */}
        <Section title="Actions">
          {!wallet.isConnected ? (
            <p className="text-sm text-gray-500 text-center py-2">
              Connect your wallet to buy
            </p>
          ) : contract.status === 'success' ? (
            <div className="space-y-3 text-center">
              <p className="text-emerald-400 font-semibold text-lg">🎉 Purchase confirmed!</p>
              <a
                href={`https://stellar.expert/explorer/testnet/tx/${contract.txHash}`}
                target="_blank"
                rel="noreferrer"
                className="block text-xs font-mono text-indigo-400 underline break-all"
              >
                {contract.txHash}
              </a>
              <button
                onClick={contract.reset}
                className="w-full py-3 rounded-xl bg-gray-700 hover:bg-gray-600
                           text-white font-semibold transition-colors text-sm"
              >
                Buy Again
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Quantity selector */}
              <div className="space-y-1">
                <label className="text-xs text-gray-500">Quantity</label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={isBuying}
                    className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-gray-700
                               text-white font-bold text-lg disabled:opacity-40
                               disabled:cursor-not-allowed transition-colors"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-2xl font-bold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    disabled={isBuying}
                    className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-gray-700
                               text-white font-bold text-lg disabled:opacity-40
                               disabled:cursor-not-allowed transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="bg-gray-800 rounded-xl p-3 flex justify-between items-center">
                <span className="text-sm text-gray-400">Total</span>
                <span className="font-semibold text-white">
                  {totalPrice(quantity)} XLM
                </span>
              </div>

              {/* Buy button */}
              <button
                onClick={handleBuy}
                disabled={isBuying}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500
                           disabled:opacity-60 disabled:cursor-not-allowed
                           text-white font-semibold transition-colors"
              >
                {isBuying ? <StatusLabel status={contract.status} /> : 'Buy Baguncinha 🍡'}
              </button>

              {contract.error && <ErrorBox message={contract.error} />}
            </div>
          )}
        </Section>

        {/* Contract info */}
        <Section title="Contract Info">
          <InfoRow label="Contract ID" value={CONTRACT_ID} mono />
          <InfoRow label="Network"     value={NETWORK_PASSPHRASE} />
          <InfoRow label="RPC"         value={RPC_URL} mono />
        </Section>

      </div>
    </main>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-gray-900 rounded-2xl p-5 space-y-3 border border-gray-800">
      <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
        {title}
      </h2>
      {children}
    </div>
  )
}

function InfoRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-gray-500">{label}</span>
      <span className={`text-sm break-all ${mono ? 'font-mono text-indigo-300' : 'text-gray-200'}`}>
        {value}
      </span>
    </div>
  )
}

function ErrorBox({ message }: { message: string }) {
  return (
    <p className="text-red-400 text-xs bg-red-950 rounded-xl p-3 whitespace-pre-wrap border border-red-800">
      {message}
    </p>
  )
}

function StatusLabel({ status }: { status: string }) {
  const labels: Record<string, string> = {
    building:   '🔨 Building transaction…',
    signing:    '✍️  Sign in Freighter…',
    submitting: '🚀 Submitting…',
  }
  return <>{labels[status] ?? 'Processing…'}</>
}

export default App
