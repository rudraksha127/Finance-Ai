# ADR-0031: Trader King Platform Stack & Finance-Ai Integration

- **Date:** 2026-11-28
- **Status:** Accepted
- **Supersedes (for Trader King Product Surface):** ADR-0022 / ADR-0030 (Vite SPA) and extends ADR-0005 / ADR-0029 (File-based / FastAPI ML engine)

## Context
The reference repository `rudraksha127/Finance-Ai` implements an end-to-end research ML pipeline in Python (ingestion, cleaning, 52-feature engineering, labeling, dataset versioning, training, walk-forward backtesting, FastAPI inference + read endpoints, and a Vite/React research dashboard) backed by file storage (CSV/Parquet/JSONL per ADR-0005).

The Trader King product specification and UI designs (`rudra/rudra/*.png`) require:
1. A full 69-screen single-trader application built with **Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, Radix UI, Motion (Framer Motion), and Lucide React**.
2. A **NestJS** backend with REST + WebSocket endpoints, authentication, watchlists, trade planning, portfolio monitoring, notifications/alerts, trade journal, and settings.
3. A **PostgreSQL** relational data model, while preserving the working Python ML engine and respecting local environment constraints (PostgreSQL/Docker not installed on the local development host).

## Decision
1. **Unified Monorepo (`apps/web`, `apps/api`, `packages/contracts`)**:
   - `apps/web`: Next.js App Router frontend implementing all 69 Trader King screens (`TK-001`–`TK-069`) and system error/state pages.
   - `apps/api`: NestJS backend owning product domain workflows, RBAC/session cookies, rate limiting, WebSocket notifications, risk/position-size math, and persistent user state.
   - `packages/contracts`: Shared TypeScript interfaces, enums, and Zod validation schemas shared between Next.js and NestJS.
2. **ML Bridge Pattern (`MlBridgeService`)**:
   - Preserve `Finance-Ai` untouched as the research & inference engine.
   - NestJS connects to `ML_ENGINE_URL` (`/health`, `/ready`, `/predict`, `/candles/{ticker}`, `/models`, `/backtests`, `/experiments`, `/predictions`) via a typed HTTP adapter with timeouts and explicit provenance (`source: 'ml-engine' | 'demo'`).
   - When the FastAPI process is offline, NestJS cleanly degrades to deterministic, explicitly labelled demo responses without fabricating live market feeds.
3. **PostgreSQL + Local Development Store Dual Repository**:
   - Define the complete relational PostgreSQL schema and initial SQL migration in `apps/api/prisma/`.
   - Program NestJS services against repository interfaces (`PersistenceModule`) supporting both `PrismaPostgresStore` (when `PERSISTENCE_MODE=postgres` and a live `DATABASE_URL` is configured) and `LocalJsonDevStore` (default local mode when PostgreSQL is unavailable).
4. **Execution Safety Boundary**:
   - Strictly enforce `TRADE` / `WAIT` / `NO TRADE` decision outputs with no autonomous order execution endpoints anywhere in `apps/api` or `apps/web`.

## Consequences
- Preserves all existing `Finance-Ai` research and ML capabilities without destructive Python rewrites.
- Satisfies the canonical Next.js + NestJS + PostgreSQL architecture with strict shared type contracts.
- Enables immediate local execution and full automated testing even before PostgreSQL is provisioned on the host.
