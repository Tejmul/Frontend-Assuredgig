# Assured Gig Frontend — Architecture

This document describes how the **Assured Gig** Next.js application is structured, how data flows, and how it talks to the backend. It is the primary reference for onboarding and system design discussions.

## System context

The frontend is a **single-page style** [Next.js 15](https://nextjs.org/) app using the **App Router**. There are **no** Next.js Route Handlers or API routes in this repository for business logic. Persistence, authentication tokens, and WebSockets are handled by an **external REST + WebSocket API** (typically Django-style paths under `/api/v1/`).

```mermaid
flowchart LR
  subgraph Browser
    UI[React UI]
    LS[(localStorage)]
  end
  subgraph NextJS[Next.js app]
    RSC[Server components where used]
    CC[Client components]
  end
  subgraph Backend[External API]
    REST[REST API]
    WS[WebSocket chat]
  end
  UI --> CC
  CC --> REST
  CC --> WS
  CC --> LS
```

## Technology stack

| Layer | Choice | Notes |
|--------|--------|--------|
| Framework | Next.js 15 (App Router) | `src/app/` file-based routing |
| UI | React 19 | Client-heavy pages use `'use client'` |
| Language | TypeScript | Path alias `@/` → `src/` |
| Styling | Tailwind CSS 3 + `tailwindcss-animate` | `globals.css`, `tailwind.config.js` |
| Components | Radix UI primitives | Under `src/components/ui/` |
| Motion | Framer Motion / `motion` | Marketing sections, navbar |
| HTTP | Axios | Shared instance in `src/lib/axios.ts` |
| Forms / validation | react-hook-form, Zod | Used where pages implement forms |
| Charts | Recharts | Dashboard-style views |

**Dependencies present but unused in `src/` today:** `next-auth`, `@prisma/client` / `prisma` (no Prisma schema in repo). Authentication is implemented with **JWT in `localStorage`** and the custom `AuthProvider`, not NextAuth.

## Application shell

The root layout wraps every page with global providers and chrome.

```mermaid
flowchart TB
  Root[app/layout.tsx RootLayout]
  TP[ThemeProvider]
  AP[AuthProvider]
  ToastP[ToastProvider]
  SP[ScrollProgress]
  Kids[children - page content]
  Foot[Footer]
  Root --> TP --> AP --> ToastP --> SP
  ToastP --> Kids
  ToastP --> Foot
```

- **`ThemeProvider`** (`src/context/ThemeContext.tsx`): light/dark theme, `localStorage`, system preference.
- **`AuthProvider`** (`src/context/AuthContext.tsx`): login/register/logout, profile fetch, JWT storage.
- **`ToastProvider`** (`src/context/ToastContext.tsx`): app-wide toasts.

Nested layouts:

- **`src/app/auth/layout.tsx`** — auth section wrapper.
- **`src/app/chat/layout.tsx`** — chat section background/theme handling.

Some marketing pages (e.g. home) render their own sections; **`Navbar`** (`src/components/layout/Navbar.tsx`) is used on internal routes where a consistent app header is needed. **`MainLayout`** (`src/components/layout/MainLayout.tsx`) is an alternate marketing-style shell (nav/footer) and may not match all auth route paths (e.g. `/auth/login` vs legacy paths in that file).

## Authentication and HTTP

### Token flow

```mermaid
sequenceDiagram
  participant User
  participant Auth as AuthContext
  participant API as REST API
  participant LS as localStorage
  User->>Auth: login / register
  Auth->>API: POST users/login/ or users/register/
  API-->>Auth: access + refresh
  Auth->>LS: set accessToken, refreshToken
  Auth->>API: GET users/profile/
  API-->>Auth: user + profile
```

- **Access token** is sent on each request via an Axios request interceptor (`Authorization: Bearer …`).
- On **401**, the response interceptor attempts **`users/token/refresh/`**; on failure it clears tokens and sends the browser to **`/auth/login`**.

### Security note

Tokens live in **`localStorage`**, which is common for SPA-style clients but is vulnerable to XSS. Mitigations should include strict CSP, dependency hygiene, and careful handling of user-generated content. For higher assurance, consider httpOnly cookies and SameSite policies (requires backend cooperation).

## Real-time chat

`src/hooks/useWebSocket.ts` opens a WebSocket to:

`ws(s)://<API_HOST>/ws/chat/<roomSlug>/?token=<accessToken>`

The base URL is derived from `NEXT_PUBLIC_API_BASE_URL` (HTTP → WS scheme swap). REST endpoints under `/chat/` complement this (rooms, messages, send). See [ROUTES_AND_API.md](./ROUTES_AND_API.md) for a consolidated list.

## Source directory map

High-level layout of `src/`:

```mermaid
flowchart TB
  app[app/ - routes and layouts]
  comp[components/ - UI and features]
  ctx[context/ - React context providers]
  hooks[hooks/ - e.g. useWebSocket]
  lib[lib/ - axios, utils, mockData]
  reg[registry/ - demos / registry examples]
  app --> comp
  comp --> ctx
  comp --> lib
  hooks --> ctx
```

| Path | Role |
|------|------|
| `src/app/**` | Routes (`page.tsx`), nested `layout.tsx`, colocated feature components (e.g. `gigs/components/`) |
| `src/components/ui/` | Reusable primitives (Button, Dialog, Card, …) — Radix + Tailwind |
| `src/components/sections/` | Landing/marketing sections (Hero, FAQ, …) |
| `src/components/magicui/` | Accent/marketing components (marquee, hero video, …) |
| `src/components/layout/` | Navbar, MainLayout |
| `src/components/auth/` | AuthWrapper (themed auth shell) |
| `src/context/` | Theme, Auth, Toast |
| `src/lib/axios.ts` | API base URL, interceptors, refresh queue |
| `src/lib/utils.ts` | `cn()` and shared helpers |
| `src/hooks/useWebSocket.ts` | Chat WebSocket lifecycle |

## Domain modules (conceptual)

```mermaid
flowchart LR
  subgraph Marketing
    Home[Homepage sections]
    Contact[Contact / feedback]
  end
  subgraph Identity
    Login[auth/login]
    Register[auth/register]
    Profile[profile]
  end
  subgraph Marketplace
    Gigs[gigs CRUD + apply]
    Dash[dashboard client/freelancer]
  end
  subgraph Portfolio
    PF[portfolios CRUD]
  end
  subgraph Contracts
    CT[contract list/detail/drafts/milestones]
  end
  subgraph Comms
    Chat[chat list + room]
  end
  Identity --> Marketplace
  Marketplace --> Contracts
  Identity --> Portfolio
  Identity --> Comms
```

Feature logic lives mainly in **client page components** that call **`axiosInstance`**. Shared state for the current user is in **`AuthContext`**.

## Build and configuration

- **`next.config.js`**: `images.domains` for remote images.
- **`tsconfig.json`**: `@/*` → `./src/*`.
- **Environment**: `NEXT_PUBLIC_API_BASE_URL` must point at the API root (default in code: `http://localhost:8000/api/v1/`). See README and [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md).

## Related documents

- [ROUTES_AND_API.md](./ROUTES_AND_API.md) — Route inventory and frontend API usage map.
- [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) — Conventions and how to extend the app.
