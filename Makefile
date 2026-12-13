# Monorepo root. Three apps live under apps/, each self-contained with its own
# toolchain, .gitignore and deploy story. Neither api nor admin has a Makefile of
# its own, so the targets below call each app's tool directly, with an app prefix
# (api-*, admin-*, mobile-*) so their names never collide.
#
# Every target runs with cwd = its app directory: apps/api reads .env from there.

.PHONY: help install-git-hooks \
        api-run api-check api-test api-fmt api-up api-down \
        admin-install admin-dev admin-build admin-lint admin-deploy \
        mobile-assemble mobile-test mobile-lint mobile-clean

help:
	@echo "api:    api-run          cargo run (needs apps/api/.env)"
	@echo "        api-check | api-test | api-fmt"
	@echo "        api-up | api-down  docker compose (api + postgres + redis) in apps/api"
	@echo "admin:  admin-install    npm ci"
	@echo "        admin-dev | admin-build | admin-lint"
	@echo "        admin-deploy     build and scp dist/ to the server (apps/admin/deploy.sh)"
	@echo "mobile: mobile-assemble  ./gradlew :android:learncast:assembleDebug"
	@echo "        mobile-test | mobile-lint | mobile-clean"
	@echo "git:    install-git-hooks  copy .githooks/pre-commit into .git/hooks"
	@echo "                           (also done by any Android build via installGitHook)"

## ── git ──────────────────────────────────────────────────────────────────────
install-git-hooks:
	cp .githooks/pre-commit "$$(git rev-parse --git-path hooks)/pre-commit"
	chmod +x "$$(git rev-parse --git-path hooks)/pre-commit"

## ── api (Rust · axum · sqlx) ─────────────────────────────────────────────────
api-run:
	cd apps/api && cargo run
api-check:
	cd apps/api && cargo check
api-test:
	cd apps/api && cargo test
api-fmt:
	cd apps/api && cargo fmt
api-up:
	cd apps/api && docker compose up -d
api-down:
	cd apps/api && docker compose down

## ── admin (Vite · React · npm) ───────────────────────────────────────────────
admin-install:
	cd apps/admin && npm ci
admin-dev:
	cd apps/admin && npm run dev
admin-build:
	cd apps/admin && npm run build
admin-lint:
	cd apps/admin && npm run lint
admin-deploy:
	cd apps/admin && ./deploy.sh

## ── mobile (Kotlin Multiplatform · Gradle) ───────────────────────────────────
mobile-assemble:
	cd apps/mobile && ./gradlew :android:learncast:assembleDebug
mobile-test:
	cd apps/mobile && ./gradlew :shared:testAndroidHostTest
mobile-lint:
	cd apps/mobile && ./gradlew :android:learncast:lintRelease ktlintCheck
mobile-clean:
	cd apps/mobile && ./gradlew clean
