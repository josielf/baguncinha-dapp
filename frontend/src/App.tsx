import { CONTRACT_ID, NETWORK_PASSPHRASE, RPC_URL } from './config'

function App() {
  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-8">
      <div className="max-w-lg w-full space-y-6">

        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">🍡 Baguncinha</h1>
          <p className="text-gray-400 text-sm">Stellar Testnet DApp</p>
        </div>

        {/* Contract Info */}
        <div className="bg-gray-900 rounded-2xl p-5 space-y-3 border border-gray-800">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
            Contract Info
          </h2>
          <InfoRow label="Contract ID" value={CONTRACT_ID} mono />
          <InfoRow label="Network"     value={NETWORK_PASSPHRASE} />
          <InfoRow label="RPC"         value={RPC_URL} mono />
        </div>

        {/* Placeholder actions */}
        <div className="bg-gray-900 rounded-2xl p-5 space-y-3 border border-gray-800">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
            Actions
          </h2>
          <button
            disabled
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40
                       disabled:cursor-not-allowed font-semibold transition-colors"
          >
            Connect Wallet
          </button>
          <button
            disabled
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40
                       disabled:cursor-not-allowed font-semibold transition-colors"
          >
            Buy Baguncinha
          </button>
        </div>

      </div>
    </main>
  )
}

function InfoRow({
  label,
  value,
  mono = false,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-gray-500">{label}</span>
      <span
        className={`text-sm break-all ${mono ? 'font-mono text-indigo-300' : 'text-gray-200'}`}
      >
        {value}
      </span>
    </div>
  )
}

export default App
