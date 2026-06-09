# OpenFund Protocol — Frontend

> Decentralized funding infrastructure for open-source projects on Ethereum.

OpenFund Protocol lets anyone create recurring on-chain funding streams for open-source contributors, track earnings in real time, and claim payouts — all from a clean, modern dashboard.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Pages & Routes](#pages--routes)
- [Component Library](#component-library)
- [Hooks](#hooks)
- [API Integration](#api-integration)
- [Wallet Integration](#wallet-integration)
- [State Management](#state-management)
- [Mock Data & Dev Mode](#mock-data--dev-mode)
- [Scripts](#scripts)
- [Contributing](#contributing)

---

## Overview

OpenFund Protocol is a blockchain-based funding system that allows project owners to:

- **Create funding streams** — define monthly payouts in ETH/USDC/DAI to a set of contributors with configurable split percentages
- **Manage contributors** — track allocations, earned amounts, and claimable balances per wallet
- **Track milestones** — lock portions of funding behind verifiable deliverables
- **Visualize revenue** — real-time analytics on funding inflows and outflows per project

Contributors can connect their wallet to view claimable earnings across all active streams and trigger on-chain claim transactions.

---

## Features

- **Wallet connection** — MetaMask and any EIP-1193 compatible provider (Rabby, Coinbase Wallet, etc.)
- **Funding stream creation** — configurable monthly rate, currency, duration, start date, and multi-recipient splits
- **Split configurator** — add/remove recipients with live percentage validation (must total 100%) and payout preview
- **Revenue analytics** — area chart showing 6-month inflow/outflow history per project
- **Contributor dashboard** — total earned, claimable balance, payout history with on-chain tx links
- **Milestone tracking** — per-project deliverables with funding locked until completion
- **Project explorer** — tabbed view of contributors, active streams, and milestones
- **Activity feed** — chronological on-chain event log (payouts, stream changes, milestones)
- **Collapsible sidebar** — persisted navigation state, responsive layout
- **Dark SaaS UI** — navy/emerald design system, no heavy UI framework dependencies

---

## Tech Stack

| Layer | Library | Version |
|---|---|---|
| Framework | React | 18.x |
| Build tool | Vite | 5.x |
| Language | TypeScript | 5.x (strict) |
| Styling | TailwindCSS | 3.x |
| State management | Zustand | 5.x |
| Wallet / blockchain | viem | 2.x |
| Charts | Recharts | 2.x |
| Icons | lucide-react | 0.44x |
| Routing | React Router | 6.x |

No component framework (no MUI, Chakra, shadcn) — the UI is built from scratch with Tailwind to keep the bundle lean and the design fully controlled.

---

## Project Structure

```
openfund-frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── charts/
│   │   │   └── RevenueChart.tsx       # Recharts AreaChart with custom tooltip
│   │   ├── layout/
│   │   │   ├── Header.tsx             # Sticky top bar — search + wallet button
│   │   │   ├── Layout.tsx             # Root shell — sidebar + header + <Outlet />
│   │   │   └── Sidebar.tsx            # Collapsible nav with active-route highlight
│   │   ├── ui/
│   │   │   ├── Badge.tsx              # Inline status chips (active/paused/pending…)
│   │   │   ├── Button.tsx             # Polymorphic button (5 variants, 3 sizes)
│   │   │   ├── Card.tsx               # Surface container with optional glow
│   │   │   ├── Input.tsx              # Text input + Select with label/error/hint
│   │   │   └── Modal.tsx              # Focus-trapped dialog with backdrop
│   │   └── wallet/
│   │       └── ConnectWallet.tsx      # Connect button + address dropdown
│   ├── hooks/
│   │   ├── useContributor.ts          # Fetch contributor profile + claim action
│   │   ├── useFundingStreams.ts        # Fetch + pause/resume funding streams
│   │   ├── useProject.ts              # Fetch project, milestones, revenue data
│   │   └── useWallet.ts               # Connect/disconnect + event subscriptions
│   ├── lib/
│   │   ├── api.ts                     # Typed REST client (5 namespaces)
│   │   ├── utils.ts                   # cn(), address/currency/date formatters
│   │   └── wallet.ts                  # viem client factory + EIP-1193 helpers
│   ├── pages/
│   │   ├── ActivityPage.tsx           # On-chain event feed
│   │   ├── ContributorPage.tsx        # Earnings overview + claim modal
│   │   ├── CreateStream.tsx           # Multi-field stream creation form
│   │   ├── Dashboard.tsx              # Stat cards, revenue chart, stream table
│   │   ├── ProjectPage.tsx            # Project detail with tabbed panels
│   │   └── SettingsPage.tsx           # Wallet info, API config, preferences
│   ├── store/
│   │   └── useAppStore.ts             # Zustand global store (wallet, UI state)
│   ├── types/
│   │   └── index.ts                   # All shared TypeScript interfaces
│   ├── App.tsx                        # Route definitions
│   ├── index.css                      # Tailwind directives + scrollbar styles
│   ├── main.tsx                       # React root mount
│   └── vite-env.d.ts                  # Vite environment type reference
├── .env.example
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- **Node.js** 18 or later
- **npm** 9 or later
- A MetaMask (or compatible) browser extension for wallet features

### 1. Clone the repository

```bash
git clone https://github.com/OpenFund-Protocol/openfund-frontend.git
cd openfund-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your values (see [Environment Variables](#environment-variables)).

### 4. Start the development server

```bash
npm run dev
```

The app is served at [http://localhost:5173](http://localhost:5173).

> **No backend?** All hooks fall back to realistic mock data in development mode when the API is unreachable, so every page is fully functional out of the box.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:4000/api/v1` | Backend REST API base URL |

All variables must be prefixed with `VITE_` to be accessible in the browser bundle.

---

## Pages & Routes

### `/` — Dashboard

The main overview screen.

- **Stat cards**: total funded, active streams, contributor count, monthly outflow — each with trend indicators
- **Revenue chart**: 6-month inflow vs outflow area chart
- **Network summary**: protocol-wide metrics (TVL, payout success rate, etc.)
- **Streams table**: paginated list of all funding streams with status, rate, total funded, contributor count — inline pause/resume actions
- **Upcoming payouts**: next scheduled payouts with amounts and dates

### `/projects/:id` — Project Detail

Deep-dive into a single project.

- Hero card with project metadata, tags, and GitHub/website links
- Four KPI tiles: total funding, active streams, contributors, monthly rate
- Funding history chart
- **Tabbed panels**:
  - *Contributors* — allocation bar, total earned, claimable balance per wallet
  - *Streams* — all funding streams attached to this project
  - *Milestones* — deliverables with funding locks and completion actions

### `/create-stream` — Create Stream

Guided form to create a new funding stream.

- Project ID, monthly rate, currency (ETH/USDC/DAI), duration, start date
- Live total value calculation
- **Split configurator**: add/remove recipients, set percentages — real-time 100% validation with color indicator
- **Payout preview**: per-recipient monthly amounts before submission
- Requires wallet connection

### `/contributor` — Earnings

Connected-wallet earnings dashboard.

- Identity card with ENS name (if available), role badge, and copy-address button
- KPI tiles: total earned, claimable, active streams, projects supported
- Allocation progress bar + monthly yield breakdown
- Claim modal with on-chain confirmation warning
- Payout history table with Etherscan tx links

### `/activity` — Activity

Chronological on-chain event log.

- Payouts, stream creations, stream pauses, milestone completions
- Status icons: confirmed (green), pending (yellow), failed (red)
- Direct Etherscan links per event

### `/settings` — Settings

- Connected wallet info (address, balance, chain)
- API endpoint and key configuration
- Notification preference toggles
- Clear local data (localStorage reset)

---

## Component Library

All UI primitives live in `src/components/ui/` and are built with Tailwind — no runtime CSS-in-JS.

### `Button`

```tsx
<Button variant="primary" size="md" loading={false} icon={<Zap />}>
  Create Stream
</Button>
```

| Prop | Type | Default |
|---|---|---|
| `variant` | `primary \| secondary \| ghost \| danger \| outline` | `secondary` |
| `size` | `sm \| md \| lg` | `md` |
| `loading` | `boolean` | `false` |
| `icon` | `ReactNode` | — |

### `Badge`

```tsx
<Badge variant="active" dot>active</Badge>
```

Variants: `default`, `active`, `paused`, `completed`, `pending`, `error`

### `Card`

```tsx
<Card glow padding="md">
  <CardHeader>
    <CardTitle>Revenue</CardTitle>
  </CardHeader>
  ...
</Card>
```

### `Input` / `Select`

```tsx
<Input
  label="Monthly Rate"
  type="number"
  suffix="ETH"
  error={errors.monthlyRate}
  hint="Amount paid per month"
/>
```

### `Modal`

```tsx
<Modal open={open} onClose={() => setOpen(false)} title="Confirm Claim">
  ...
</Modal>
```

Closes on Escape key and backdrop click. Locks body scroll while open.

---

## Hooks

### `useWallet()`

```ts
const { wallet, connect, disconnect, isConnected, isConnecting, hasWallet } = useWallet()
```

Manages wallet lifecycle: connect via `eth_requestAccounts`, syncs balance, subscribes to `accountsChanged` and `chainChanged` events.

### `useFundingStreams(projectId?)`

```ts
const { streams, loading, error, refetch, pauseStream, resumeStream } = useFundingStreams()
```

Fetches stream list; optionally filtered by project. Exposes optimistic `pauseStream`/`resumeStream` mutations.

### `useProject(id)`

```ts
const { project, milestones, revenue, loading, completeMilestone } = useProject(id)
```

Parallel-fetches project detail, milestone list, and revenue analytics. Exposes `completeMilestone(id)` with optimistic UI update.

### `useContributor(address)`

```ts
const { contributor, payouts, summary, loading, claiming, claimFunds } = useContributor(address)
```

Fetches contributor profile, payout history, and summary stats for the connected wallet. `claimFunds()` triggers the on-chain claim and zeroes the local claimable balance on success.

---

## API Integration

`src/lib/api.ts` exports a typed REST client. All methods return `Promise<ApiResponse<T>>` and throw `ApiError` on non-2xx responses.

```ts
// Projects
projectsApi.list()                          // GET /projects
projectsApi.get(id)                         // GET /projects/:id
projectsApi.create(payload)                 // POST /projects

// Funding Streams
streamsApi.list(projectId?)                 // GET /streams?projectId=
streamsApi.get(id)                          // GET /streams/:id
streamsApi.create(payload)                  // POST /streams
streamsApi.pause(id)                        // POST /streams/:id/pause
streamsApi.resume(id)                       // POST /streams/:id/resume

// Contributors
contributorsApi.list(projectId)             // GET /projects/:id/contributors
contributorsApi.get(address)                // GET /contributors/:address
contributorsApi.claimFunds(address)         // POST /contributors/:address/claim

// Payouts
payoutsApi.list(streamId?)                  // GET /payouts?streamId=
payoutsApi.get(id)                          // GET /payouts/:id

// Analytics
analyticsApi.revenue(projectId, months?)    // GET /analytics/revenue
analyticsApi.summary(address)              // GET /analytics/summary
```

Authentication is handled via a `Bearer` token read from `localStorage` under the key `auth_token`.

---

## Wallet Integration

Wallet logic lives in `src/lib/wallet.ts` and `src/hooks/useWallet.ts`.

**Provider detection**: checks `window.ethereum` — works with MetaMask, Rabby, Coinbase Wallet, and any EIP-1193 provider.

**Connect flow**:
1. `eth_requestAccounts` → get address
2. `eth_chainId` → parse current network
3. `viem` `getBalance` → fetch ETH balance

**Event subscriptions**: `onAccountsChanged` and `onChainChanged` update Zustand store on wallet/network switch. Both listeners are cleaned up on unmount.

**Supported networks**: Ethereum Mainnet (chainId 1) and Sepolia Testnet (chainId 11155111). The viem `createPublicClient` falls back to mainnet for unknown chain IDs.

---

## State Management

Global state is managed by **Zustand** (`src/store/useAppStore.ts`).

```ts
// Wallet state
wallet: { address, chainId, balance, status }
setWallet(partial)
disconnectWallet()

// UI state
sidebarOpen: boolean
toggleSidebar()
setSidebarOpen(open)

// Recent projects (persisted)
recentProjects: Project[]
addRecentProject(project)
```

The `wallet` and `recentProjects` slices are persisted to `localStorage` under the key `openfund-app` via Zustand's `persist` middleware. UI state (sidebar) is session-only.

---

## Mock Data & Dev Mode

Each data hook checks `import.meta.env.DEV` and falls back to fixture data if the API call fails. This means the full UI is usable immediately without a running backend:

| Hook | Mock data includes |
|---|---|
| `useFundingStreams` | 4 streams across real OSS projects |
| `useProject` | Project detail, 3 milestones, 6-month revenue |
| `useContributor` | Contributor profile, 3 payout records, summary stats |

Mock data is co-located with each hook file and reflects realistic on-chain values (ETH amounts, addresses, timestamps).

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR at `localhost:5173` |
| `npm run build` | Type-check + production bundle to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint across all source files |

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make your changes and ensure `npm run build` passes with no type errors
4. Open a pull request against `main`

Please keep PRs focused — one feature or fix per PR. The project uses strict TypeScript; all new code must be fully typed.

---

## License

MIT
