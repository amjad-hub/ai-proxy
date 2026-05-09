# ProxyVPN — Project Map

## [TECH_STACK]

| Layer | Technology | Version | Rationale |
|---|---|---|---|
| Desktop Shell | Tauri v2 | ^2.x | Rust-native TUN/TAP، أصغر حجماً من Electron |
| Frontend | React + TypeScript | 19.2.6 / 6.0.3 | PWA-ready، TypeScript شاملة |
| Build | Vite | 8.x | + vite-plugin-pwa 1.3.0 |
| Backend | Node.js + Fastify | 24 LTS / ^5.x | أداء أعلى من Express، TypeScript first |
| ORM | Drizzle ORM | latest | أخف من Prisma، SQL-like |
| DB | PostgreSQL | 17 | |
| Cache/Queue | Redis | 7.x | |
| VPN Protocol | WireGuard | 1.0.20260223 | أسرع وأحدث بروتوكول VPN |
| TUN Adapter (Rust) | `tun` crate | latest | إنشاء واجهة TUN من Rust |
| Payments USD | Stripe SDK | 22.1.1 | API 2026-04-22.dahlia |
| Payments RUB | @webzaytsev/yookassa-ts-sdk | 3.2.2 | TypeScript SDK كامل |
| Logger | pino | latest | Async, non-blocking |
| Auth | JWT (jsonwebtoken) | latest | |

## [SYSTEM_FLOW]

```
User → Tauri App (React UI) → HTTPS → Fastify API
                                           ↓
                              ┌──────────────────────┐
                              | Auth Service          |
                              |   → JWT签发            |
                              | Payments Service      |
                              |   → Stripe (USD)      |
                              |   → YooKassa (RUB)    |
                              | VPN Manager           |
                              |   → WG creds + assign |
                              └──────────┬───────────┘
                                         ↓
                              WireGuard Server (region-1..N)
                              → tc qdisc rate limit (1/10 Mbps)
                              → NAT → Internet
```

### Bandwidth Enforcement
- **Free**: `tc qdisc add dev wg0 root tbf rate 1mbit burst 32kbit latency 50ms`
- **Paid**: `tc qdisc add dev wg0 root tbf rate 10mbit burst 128kbit latency 50ms`
- Centralized: done server-side per peer via `PostUp` scripts

### Auto Region Selection
1. Client pings all WG servers (`GET /api/v1/servers/latency`)
2. Returns server list with RTT
3. Auto mode → connects to lowest RTT
4. Manual mode → user picks from list

## [ARCHITECTURE]

```
project-root/
├── client/                       # Tauri + React PWA
│   ├── src/                      # React app
│   │   ├── pages/                # Route pages
│   │   ├── components/           # Reusable UI
│   │   ├── hooks/                # React hooks
│   │   ├── services/             # API calls
│   │   ├── stores/               # State (zustand)
│   │   └── styles/
│   └── src-tauri/                # Rust native
│       └── src/                  # TUN, WG, IPC
├── server/                       # Fastify backend
│   ├── src/
│   │   ├── modules/              # Domain modules
│   │   │   ├── auth/
│   │   │   ├── payments/
│   │   │   └── vpn/
│   │   ├── core/                 # Shared infra
│   │   └── db/                   # Schema + migrations
│   └── ...
├── infrastructure/               # Docker, scripts
│   ├── docker-compose.yml
│   ├── wireguard/
│   └── postgres/
└── PROJECT_MAP.md
```

### Design Rules
1. **No circular imports** — modules depend on `core/` only, never on each other
2. **No shared types across client/server** — each copies what it needs
3. **No micro-files** — < 10 files per module
4. **One `index.ts` per module** — exposes public API only

## [ORPHANS & PENDING]

| Item | Status | Notes |
|---|---|---|
| TUN device creation in Rust | PENDING | Needs OS-level permissions, platform-specific |
| WireGuard key generation | PENDING | Server-side `wg genkey` |
| Stripe webhook idempotency | PENDING | Use idempotency keys |
| YooKassa 54-FZ receipts | PENDING | Russian law requirement |
| PWA offline mode | PENDING | service worker registration |
| Auto-region latency probes | PENDING | ICMP/HTTP ping from client |
| Admin dashboard | ORPHAN | خارج الـ MVP |
| Mobile apps | ORPHAN | المرحلة الثانية |
