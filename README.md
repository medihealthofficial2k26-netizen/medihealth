# MediHealth Frontend

Production-ready Next.js frontend for the MediHealth Pharmacy Marketplace with **two dashboards** in one app:

- **Super Admin** — platform KPIs, pending store approvals, system status
- **Merchant Portal** — pharmacy KPIs, Marg ERP status, prescription review

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Zustand (auth + UI state)
- TanStack Query (server state)
- Axios (HTTP client + interceptors)
- Sonner (toasts)
- Lucide React (icons)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and choose Admin or Merchant.

## Project structure

```
src/
├── app/
│   ├── (admin)/admin/          # Super Admin routes
│   ├── (merchant)/merchant/    # Merchant portal routes
│   ├── layout.tsx
│   └── page.tsx                # Portal picker
├── components/
│   ├── common/                 # Button, Input, Badge, Table helpers, loaders
│   ├── dashboard/
│   │   ├── admin/              # Admin sidebar, header, stats, table
│   │   └── merchant/           # Merchant sidebar, header, Rx review
│   └── providers/
├── hooks/                      # TanStack Query hooks
├── lib/
│   ├── http-client.ts          # Axios instance + interceptors
│   ├── error-handler.ts
│   ├── query-client.ts
│   └── utils.ts
├── services/                   # API layer (mock + real)
├── store/                      # Zustand stores
└── types/
```

## Environment

Copy `.env.example` to `.env.local`:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API base URL |
| `NEXT_PUBLIC_USE_MOCK_API` | `true` uses local mock data (default) |

When `NEXT_PUBLIC_USE_MOCK_API=false`, services call the real API via `httpClient`.

## Scripts

```bash
npm run dev      # development
npm run build    # production build
npm run start    # start production server
npm run lint     # ESLint
```
"# medihealth" 
