.PHONY: help dev dev-api dev-frontend dev-admin dev-web build build-api build-frontend build-admin build-web

help:
	@printf '%s\n' \
		'Usage: make <target>' \
		'  dev                            Start FastAPI and both frontends' \
		'  dev-api, dev-frontend          Start FastAPI or both frontends' \
		'  dev-admin, dev-web             Start one frontend' \
		'  build                          Build FastAPI and both frontends' \
		'  build-api, build-frontend      Build FastAPI or both frontends' \
		'  build-admin, build-web          Build one frontend'

dev:
	$(MAKE) -j2 dev-api dev-frontend

dev-api:
	uv run --project apps/api --locked uvicorn --app-dir apps/api app.main:app --host 127.0.0.1 --port 8082 --reload --reload-dir apps/api/app

dev-frontend:
	pnpm dev

dev-admin:
	pnpm dev:admin

dev-web:
	pnpm dev:web

build: build-api build-frontend

build-api:
	uv build apps/api --out-dir apps/api/dist

build-frontend:
	pnpm build

build-admin:
	pnpm --filter @webapp/admin build

build-web:
	pnpm --filter @webapp/web build
