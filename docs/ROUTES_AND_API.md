# Routes and API surface (frontend)

This reference lists **App Router** paths under `src/app/` and the **REST paths** the UI calls via `axiosInstance` (`src/lib/axios.ts`). All paths are relative to `NEXT_PUBLIC_API_BASE_URL` (trailing slash in env is normalized by Axios baseURL usage).

## App routes

Routes follow the folder structure: file `src/app/foo/page.tsx` → URL `/foo`.

| URL pattern | Purpose |
|-------------|---------|
| `/` | Marketing homepage (sections, bento, FAQ) |
| `/auth/login`, `/auth/register`, `/auth/forgot-password` | Authentication flows |
| `/registration` | Additional registration entry (if used) |
| `/profile` | User profile + portfolio summary |
| `/gigs` | Browse gigs |
| `/gigs/new` | Create gig (client) |
| `/gigs/[id]` | Gig detail |
| `/gigs/[id]/edit` | Edit gig |
| `/gigs/[id]/apply` | Freelancer apply |
| `/gigs/[id]/applications` | Client views applications |
| `/dashboard` | Role router / entry |
| `/dashboard/client` | Client dashboard (gigs, applications) |
| `/dashboard/freelancer` | Freelancer applied gigs |
| `/portfolios` | Portfolio gallery |
| `/portfolios/create`, `/portfolios/edit` | Create / edit own portfolio |
| `/portfolios/[id]` | Public portfolio detail |
| `/portfolio/my` | My portfolio management |
| `/portfolio-demo` | Demo page |
| `/contract` | Contracts list + actions |
| `/contract/create` | Create contract |
| `/contract/select-application` | Pick application for contract |
| `/contract/[id]` | Contract detail (milestones, disputes, etc.) |
| `/contract/[id]/create` | Contract setup on existing id |
| `/contract/[id]/draft/create`, `.../draft/view` | Draft lifecycle |
| `/chat` | Chat room list |
| `/chat/[slug]` | Room messages + WebSocket |
| `/notifications` | Notifications UI |
| `/meetings`, `/meetings/schedule` | Meetings |
| `/jobs` | Jobs listing |
| `/contact` | Contact form (posts feedback) |
| `/components` | Component showcase |
| `not-found` | 404 |

> **Note:** `MainLayout` links to paths like `/auth/signin` and `/post-job` in places; the implemented auth paths are under **`/auth/login`** and **`/auth/register`**. Prefer `Navbar` links or align URLs when refactoring.

## REST endpoints used by the frontend

Grouped by domain. Method and path are as coded in `src/` (including any typos or inconsistencies — fix in code when changing the API).

### Users & auth

| Method | Path |
|--------|------|
| POST | `/users/register/` |
| POST | `/users/login/` |
| GET | `/users/profile/` |
| PUT | `/users/profile/` |
| POST | `/users/token/refresh/` |

### Portfolio

| Method | Path |
|--------|------|
| GET | `/portfolio/` |
| GET | `/portfolio/my/` |
| POST | `/portfolio/create/` |
| PUT | `/portfolio/update/` |
| GET | `/portfolio/{id}/` |
| DELETE | `/portfolio/delete/` |

### Gigs (client / freelancer)

| Method | Path |
|--------|------|
| GET | `/client/get-all-gigs/` |
| POST | `/client/create-gig/` |
| GET | `/client/get-a-gig` / `/client/get-a-gig/` (both appear) |
| POST | `/client/update-gig/` |
| GET | `/client/get-user-gigs/` |
| GET | `/client/view-gig-appl/` |
| POST | `/client/accept-appl/` |
| POST | `/client/reject-appl/` |
| PATCH | `/client/close-gig/` |
| POST | `/freelancer/apply-gig/` |
| GET | `/freelancer/applied-gigs/` |
| POST | `/freelancer/cancel-appl/` |

### Contracts

| Method | Path |
|--------|------|
| GET | `/contracts/` |
| GET | `/contracts/stats/` |
| GET | `/contracts/available-applications/` |
| POST | `/contracts/create/` |
| GET | `/contracts/{uuid}/` |
| GET | `/contracts/{id}/history/` |
| GET | `/contracts/{id}/draft/` |
| PUT | `/contracts/{id}/` |
| POST | `/contracts/{uuid}/accept/` |
| POST | `/contracts/{uuid}/reject/` |
| POST | `/contracts/{uuid}/complete/` |
| POST | `/contracts/{contractId}/milestones/{uuid}/complete/` |
| POST | `/contracts/{contractUuid}/milestones/{uuid}/approve/` |
| POST | `/contracts/{contractUuid}/milestones/{uuid}/reject/` |
| POST | `/contracts/{contractId}/request-progress-update/` |
| POST | `/contracts/{uuid}/disputes/` |
| POST | `/contracts/{contractId}/create-draft/` |
| POST | `/contracts/{contractId}/approve-draft/` |
| POST | `/contracts/{contractId}/reject-draft/` |
| POST | `/contracts/{contractId}/cancel-draft/` |

### Chat (HTTP)

| Method | Path |
|--------|------|
| POST | `/chat/create-get-room/` |
| GET | `/chat/user-chats/` |
| GET | `chat/get-room/?room_slug=…` (relative; ensure baseURL concatenation) |
| GET | `chat/messages/?room_slug=…` |
| POST | `/chat/send-message/` |

### Other

| Method | Path |
|--------|------|
| POST | `/client/feedback/` |

### WebSocket

- `ws(s)://<host>/ws/chat/<roomSlug>/?token=<jwt>`

See `useWebSocket` for URL construction.
