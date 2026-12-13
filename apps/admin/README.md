<p align="center">
  <img src="src/apps/learncast/assets/logo.jpg" alt="LearnCast" width="120" />
</p>

<h1 align="center">LearnCast Admin</h1>

<p align="center">
  The admin panel for LearnCast: staff manage authors, topics and lessons (audio
  uploads included) through the backend's <code>/v1/admin/*</code> API.
</p>

Part of the [LearnCast monorepo](../../README.md). The API it talks to lives in
[`apps/api`](../api/README.md).

## Tech stack

| Concern | Library |
| --- | --- |
| Build / dev server | Vite 5 (`@vitejs/plugin-react-swc`) · TypeScript |
| UI | React 18 · shadcn/ui (Radix primitives) · Tailwind CSS |
| Routing | React Router v6 |
| Server state | TanStack Query v5 |
| Forms | React Hook Form + Zod |
| i18n | i18next: `en`, `ru`, `uz` |
| Package manager | **npm** (`package-lock.json`); do not add bun, yarn or pnpm lockfiles |

## Getting started

Requires Node.js and npm. Run these from `apps/admin`, or use the `make admin-*`
targets from the repo root.

```bash
npm ci            # make admin-install
npm run dev       # make admin-dev    → http://127.0.0.1:80
npm run build     # make admin-build  → dist/ (vite.config.prod.ts, no sourcemaps)
npm run lint      # make admin-lint
npm run preview   # serve the production build locally
```

The dev server binds to port 80 (`vite.config.ts`). If your OS won't let it bind
there, change `server.port`.

## Configuration

The admin panel uses no `.env` file. Each app's settings are passed to `createApp()` in
`src/apps/<app>/index.ts`:

| Option | LearnCast value |
| --- | --- |
| `baseUrl` | `https://api.anasmusa.me/learncast` (the API; requests go to `${baseUrl}/v1/admin/...`) |
| `telegramBotUsername` | `learncast_bot` (Telegram login widget) |
| `appName`, `appLogo`, `description`, `author` | branding |
| `theme`, `themeDark` | HSL colour tokens for the light and dark themes |

To work against a local API (`make api-run`, port 3000), temporarily point
`baseUrl` at `http://127.0.0.1:3000`.

`src/main.tsx` chooses the app with the `VITE_APP` env var (default `learncast`).
LearnCast is the only app so far.

## How it works

- **Auth**: admins sign in with Telegram (`POST /v1/admin/auth/login`). Tokens and
  the user are kept in `localStorage`. When a request gets a 401, `ApiClient` calls
  `/v1/admin/auth/refresh-token` once, even if several requests failed at the same
  time, and retries them.
- **API client**: `src/lib/api/client.ts` unwraps the backend's
  `BaseResponse` and sends the `Accept-Language` header for the selected UI language.
  Each resource has a module in `src/lib/services/`.
- **Audio**: a global player (`AudioContext`) sits outside the routes, so playback
  keeps going when you change pages.
- **Pagination**: list state is kept in `PaginationContext` and survives navigation.

### Routes

| Path | Page |
| --- | --- |
| `/` | Login |
| `/topics`, `/topics/create`, `/topics/:topicId/edit` | Topics |
| `/lessons`, `/lessons/create`, `/lessons/:lessonId/edit` | Lessons |
| `/authors`, `/authors/create`, `/authors/:authorId/edit` | Authors |

Every route except `/` is wrapped in `ProtectedRoute`. Add new routes in
`src/lib/app/AppRoutes.tsx`, above the `*` catch-all.

## Project structure

```
src/
├── main.tsx              # picks the app named by VITE_APP
├── apps/learncast/       # LearnCast config (API URL, bot, theme) + logo
└── lib/
    ├── app/              # createApp(), AppConfig, AppRoutes
    ├── api/client.ts     # ApiClient: BaseResponse unwrapping, token refresh
    ├── services/         # auth, author, topic, lesson, file
    ├── contexts/         # Auth, Audio, Pagination
    ├── pages/            # Login, Topics, Lessons, Authors, Create*, NotFound
    ├── components/       # Layout, AudioPlayer…; ui/ is shadcn-generated, do not edit it
    ├── i18n/             # i18next setup + locales/{en,ru,uz}.json
    ├── hooks/ types/ styles/
public/                   # privacy.html, robots.txt
```

## Deployment

```bash
make admin-deploy        # runs ./deploy.sh
```

`deploy.sh` runs the production build and copies `dist/*` with `scp` to the server,
where nginx serves it as static files. You need SSH access to that host. No CI
workflow deploys the admin panel yet.

## API changes

The admin panel mirrors the API's request and response types by hand. A change to a
`/v1/admin/*` endpoint should land in the same commit or PR as the matching update
here (see the root [`CLAUDE.md`](../../CLAUDE.md)).
