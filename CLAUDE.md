# Stellar DApp — Project context

## Tech Stack 
- Contracts: Rust 1.80+ + Soroban SDK 21
- Frontend: React 18 + TypeScript 5 + Vite + Tailwind
- Blockchain: Stellar Testnet
- Wallet: Freighter Wallet
- SDK JS: @stellar/stellar-sdk v12+

## Usual commands
- Build:    cd contracts/token && stellar contract build
- Test:     cd contracts/token && cargo test
- Deploy:   stellar contract deploy --network testnet
- Frontend: cd frontend && npm run dev

## Net and endpoints
- RPC Testnet: https://soroban-testnet.stellar.org
- Explorer:    https://stellar.expert/explorer/testnet
- Friendbot:   https://friendbot.stellar.org
- CONTRACT_ID: see frontend/src/config.ts

## Conventions
- Rust: snake_case for functions
- React: PascalCase for components
- Hooks: prefix use (useWallet, useContract)
- Env vars frontend: prefix VITE_

## Security
- Never commit .env with secret keys
- Always use require_auth() in mutant functions
- Review contracts before deploy on mainnet
