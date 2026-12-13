<p align="center">
  <img src="apps/mobile/assets/images/logo.png" alt="LearnCast" width="120" />
</p>

<h1 align="center">LearnCast</h1>

<p align="center">
  An audio learning platform: a podcast-style app for structured educational content.
  This monorepo holds the backend, the admin panel and the mobile apps, sharing one history.
</p>

| App | Path | Stack | Runs on |
| --- | --- | --- | --- |
| API | [`apps/api`](apps/api/README.md) | Rust · axum · sqlx · Postgres + Redis · Cloudflare R2 | Docker (`anaserkinov/learncast-api`) |
| Admin | [`apps/admin`](apps/admin/README.md) | Vite · React 18 · shadcn/ui · TanStack Query · npm | static `dist/` behind nginx |
| Mobile | [`apps/mobile`](apps/mobile/README.md) | Kotlin Multiplatform · Compose (Android) · SwiftUI (iOS) | Android + iOS |

## Getting started

Each app is self-contained: its own toolchain, `.gitignore`, `.env` and deploy path.
The root `Makefile` gives every app a prefixed set of targets (`make help` lists them):

```bash
make api-up            # api + postgres + redis via docker compose
make api-run           # cargo run (reads apps/api/.env)

make admin-install     # npm ci
make admin-dev

make mobile-assemble   # ./gradlew :android:learncast:assembleDebug
make mobile-test
```

## IDEs

Open **one app per IDE**, not the repo root: each indexes a single toolchain, and
all of them still find the shared `.git` higher up.

| IDE | Open |
| --- | --- |
| RustRover | `apps/api` |
| VS Code / WebStorm | `apps/admin` |
| Android Studio | `apps/mobile` |
| Xcode | `apps/mobile/ios/ios.xcodeproj` |

Claude Code goes the other way: open it at the repo root, where the cross-app work is.

## Repo layout

```
apps/api       backend (was github.com/anaserkinov/learncast-backend)
apps/admin     admin panel (was github.com/anaserkinov/learncast-admin)
apps/mobile    Android + iOS apps (this repository's history before the merge)
.github/       CI for all apps; each workflow is filtered by path
.githooks/     pre-commit: routes staged files to each app's formatter/linter
Makefile       per-app targets
```

## CI

| Workflow | Runs when | Does |
| --- | --- | --- |
| `mobile-validate.yml` | push to a feature branch touching `apps/mobile/**` | lint + host tests |
| `mobile-deploy-dev.yml` | push / PR to `dev` or `hotfix/**` touching `apps/mobile/**` | lint, tests, device tests, Firebase App Distribution |
| `api-deploy-dev.yml` | push to `dev` touching `apps/api/**` | build + push Docker image, redeploy dev server over SSH |

## Git hooks

`.githooks/pre-commit` formats and lints only the staged files of each app (ktlint,
swift-format, rustfmt, eslint) and skips any tool that is not installed. Any
Android build installs it into `.git/hooks`; otherwise run `make install-git-hooks`.

## History

The three apps were separate repositories until they were merged with
`git-filter-repo`, so `git log` and `git blame` work through the move for every file.
