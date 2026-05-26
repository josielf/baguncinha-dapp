# baguncinha-dapp

A decentralized application built on the [Stellar](https://stellar.org) blockchain using [Soroban](https://soroban.stellar.org) smart contracts.

## Tech Stack

| Layer | Technology |
|---|---|
| Smart Contracts | Rust 1.80+ · Soroban SDK 21 |
| Frontend | React 18 · TypeScript 5 · Vite · Tailwind CSS |
| Blockchain | Stellar Testnet |
| Wallet | Freighter Wallet |
| JS SDK | @stellar/stellar-sdk v12+ |

## Project Structure

```
baguncinha-dapp/
├── contracts/
│   └── token/          # Soroban token contract (Rust)
│       ├── Cargo.toml
│       └── src/
│           └── lib.rs
├── frontend/           # React + TypeScript frontend
├── scripts/            # Deploy and utility scripts
├── Cargo.toml          # Rust workspace
└── README.md
```

## Getting Started

### Prerequisites

- [Rust](https://rustup.rs/) 1.80+
- [Stellar CLI](https://developers.stellar.org/docs/tools/developer-tools/cli/install-cli)
- [Node.js](https://nodejs.org/) 18+
- [Freighter Wallet](https://www.freighter.app/) browser extension

### Build the contract

```bash
cd contracts/token
stellar contract build
```

### Run contract tests

```bash
cd contracts/token
cargo test
```

### Deploy to Testnet

```bash
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/token.wasm \
  --network testnet
```

### Run the frontend

```bash
cd frontend
npm install
npm run dev
```

## Network

| Resource | URL |
|---|---|
| RPC Testnet | https://soroban-testnet.stellar.org |
| Explorer | https://stellar.expert/explorer/testnet |
| Friendbot | https://friendbot.stellar.org |

## License

MIT
