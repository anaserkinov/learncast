# LearnCast monorepo

Three independently deployed apps share this repo. See `README.md` for the layout,
make targets and CI.

- `apps/api`: Rust backend. Owns the HTTP API (`/v1/*` for users, `/v1/admin/*` for the
  admin panel) and its OpenAPI docs (utoipa).
- `apps/admin`: Vite + React admin panel, a client of `/v1/admin/*`. See `apps/admin/CLAUDE.md`.
- `apps/mobile`: KMP app, a client of `/v1/*`. Networking lives in `apps/mobile/shared`.

## Working across apps

- A change to an API request or response lands in the same commit or PR as the client
  changes it needs. Both clients mirror the API by hand.
- Run each app's commands from its own directory (or use `make <app>-<target>` from the
  root). `apps/api` reads `.env` from its cwd.
- Each app keeps its own `.gitignore`. Only repo-wide patterns go in the root one.
- Admin uses **npm** (`package-lock.json`). Do not add bun, yarn or pnpm lockfiles.
- Commit scopes name the app: `feat(api): …`, `fix(admin): …`, `feat(mobile): …`.
