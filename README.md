# Python Webapp

一个本地开发用的 Monorepo 骨架，暂未引入登录、权限或业务表。

| 目录 | 应用 | 本地入口 |
| --- | --- | --- |
| `apps/api` | FastAPI、SQLAlchemy、Alembic | http://127.0.0.1:8000/docs |
| `apps/admin` | React + TypeScript + Vite 管理后台 SPA | http://127.0.0.1:5173 |
| `apps/web` | Next.js App Router + TypeScript C 端 | http://127.0.0.1:3001 |

## 快速启动

需要 Make、Node.js 22.12+（22.x，使用 nvm 时可运行 `nvm use`）、pnpm（版本见根 `package.json`）、uv 和 Docker Compose。后端使用 Python 3.13，若未安装可运行 `uv python install 3.13`。

在仓库根目录初始化依赖和数据库：

```sh
cp .env.example .env
pnpm install --frozen-lockfile
uv sync --project apps/api --locked
docker compose up -d --wait db
uv run --project apps/api --locked alembic -c apps/api/alembic.ini upgrade head
```

然后在仓库根目录启动后端和两个前端：

```sh
make dev
```

也可用 `make dev-api` 单独启动后端，或用 `make dev-frontend` 启动两个前端。`make dev-admin` 和 `make dev-web` 分别启动管理后台和 C 端。运行 `make help` 查看目标列表。

两个首页都会显示 API 连通状态：管理后台通过 Vite 代理请求 `/api/health`，C 端由 Next.js 服务端请求 `/health`。`/health` 只检查 API 进程是否可用，不检查数据库。

## 数据库和迁移

PostgreSQL 默认仅绑定到 `127.0.0.1:5433`。Compose 和后端共用根目录 `.env` 的 `POSTGRES_*` 设置；这些默认凭据仅供本地开发。已有卷不会随 `.env` 的变动重新初始化账号和数据库。直连外部数据库时可通过 `DATABASE_URL` 覆盖（使用 `postgresql+psycopg://`）。

`0001_baseline` 是空基线。新增 SQLAlchemy 模型时，在 `apps/api/alembic/env.py` 中导入模型模块，使其进入 `Base.metadata`。生成迁移后先检查内容，再执行升级：

```sh
uv run --project apps/api --locked alembic -c apps/api/alembic.ini revision --autogenerate -m "describe change"
uv run --project apps/api --locked alembic -c apps/api/alembic.ini upgrade head
uv run --project apps/api --locked alembic -c apps/api/alembic.ini current
```

`docker compose down` 会停止数据库并保留数据卷。

## 构建

在根目录运行 `make build` 构建全部应用，或运行 `make build-api`、`make build-frontend`、`make build-admin`、`make build-web` 按需构建。

后端的 wheel 和源码包在 `apps/api/dist`。管理后台的静态产物在 `apps/admin/dist`，静态部署时需要把同源 `/api/*` 转发到 FastAPI，并去掉 `/api` 前缀。C 端使用 `pnpm --filter @webapp/web start` 启动构建产物；如果 API 地址不是默认值，把 `apps/web/.env.example` 复制为 `apps/web/.env.local`，再设置服务端的 `API_BASE_URL`。
