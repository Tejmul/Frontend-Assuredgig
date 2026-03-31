# Developer guide

Practical conventions for working in this repository day to day.

## Prerequisites and scripts

```bash
npm install
npm run dev    # Next dev with Turbopack
npm run build
npm run start
npm run lint
```

## Environment variables

Create `.env.local` (or `.env`) in the project root:

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API root, e.g. `http://localhost:8000/api/v1/` |

The Axios client (`src/lib/axios.ts`) defaults to `http://localhost:8000/api/v1/` if unset. WebSocket URLs are derived from the same value (HTTP → WS).

Optional / documented elsewhere for full-stack setups:

- `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` — relevant if you add Prisma or NextAuth later; **current auth does not use NextAuth**.

## Path alias

Imports use `@/` for `src/`:

```ts
import { cn } from '@/lib/utils';
import { useAuthContext } from '@/context/AuthContext';
```

## When to use `'use client'`

Next.js App Router treats Server Components as the default. Add `'use client'` at the top of files that use:

- React hooks (`useState`, `useEffect`, …)
- Browser APIs (`localStorage`, `window`)
- Event handlers
- Context consumers (`useAuthContext`, `useTheme`)

Most feature pages under `src/app/` are client components because they fetch data on mount and use hooks.

## Adding a new page

1. Create `src/app/<segment>/page.tsx`.
2. If the segment needs a shared wrapper, add `layout.tsx` in the same folder.
3. Reuse **`Navbar`** + layout patterns from similar pages (e.g. gigs, profile).
4. For authenticated pages, gate UI with `useAuthContext()` (`isAuthenticated()`, `isLoading`, `user`).

There is no centralized route guard middleware in this repo; protection is **client-side** unless you add Next.js `middleware.ts` later.

## Calling the backend

Always use the shared instance:

```ts
import axiosInstance from '@/lib/axios';

const res = await axiosInstance.get('/some-endpoint/');
```

Do not create ad hoc `axios.create()` copies unless you need a different base URL or headers.

### Auth headers

The request interceptor attaches `Authorization: Bearer <accessToken>` from `localStorage`. After login/register, `AuthContext` stores tokens and fetches profile.

### Errors

Handle `error.response?.data` in UI; 401 refresh is automatic until refresh fails (then redirect to `/auth/login`).

## State and UI patterns

- **User session:** `AuthProvider` + `useAuthContext()`.
- **Theme:** `useTheme()` from `ThemeContext` (toggle, `mounted` flag to avoid hydration flashes).
- **Toasts:** `ToastContext` / toast components under `src/components/ui/toast.tsx`.

## UI components

- **Primitives:** `src/components/ui/*` — prefer these for consistency (Button, Input, Dialog, …).
- **Marketing:** `sections/`, `magicui/`, demos in `registry/example/`.

Use `cn()` from `@/lib/utils` for conditional Tailwind classes.

## TypeScript types for API entities

Some domains define local types next to routes:

- `src/app/gigs/types/gig.ts`
- `src/app/portfolios/types/portfolio.ts`

Extend these or add `types/` folders when shapes stabilize.

## Testing and quality

- Run `npm run lint` before PRs.
- There is no dedicated test runner configured in `package.json` today; add Vitest/Jest + Testing Library if you introduce unit tests.

## Documentation index

- [ARCHITECTURE.md](./ARCHITECTURE.md) — diagrams and system design
- [ROUTES_AND_API.md](./ROUTES_AND_API.md) — routes and endpoint inventory
