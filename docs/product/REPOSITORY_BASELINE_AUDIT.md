# Finance-Ai / Trader King — Repository Baseline & Code-Level Capability Audit

**Repository:** https://github.com/rudraksha127/Finance-Ai  
**Branch inspected:** main  
**Audit date:** 2026-11-29  
**Audit type:** Static repository inventory and targeted source review  
**Purpose:** Establish an evidence-based baseline before extending the repository with the Personal Quant OS modification layer.

> This is a source-inspection audit, not a penetration test, runtime verification, complete code-quality audit or production certification. File counts are from the Git tree at the audit date. No build, test suite, database migration or live broker/provider integration was executed as part of this audit.

---

## 1. Executive assessment

The repository is not a blank starter project. It has a substantial Python research engine, a retained React/Vite research dashboard, and a newer Next.js + NestJS product application. The appropriate course is to extend the existing repository incrementally, preserve the research engine and accepted ADR-0031 architecture, and introduce Personal Quant OS as a bounded intelligence/workflow extension.

The existing product surface already covers market exploration, AI scanning, trade planning, portfolio views, research pages, broker settings, journal, notifications and user settings. However, the existence of a route or service does not prove that its underlying data is live, licensed, broker-sourced or production-ready.

### Executive findings

1. The repository already has broad product and research foundations. The Python data/model/backtesting lifecycle is materially implemented. The Next.js application has 61 trader-area page files. The NestJS API has 14 controllers and 100 HTTP route decorators in the inspected controller set.
2. The current product API still contains demo/catalog-driven paths. Market breadth, catalogue quotes, portfolio values/orders and some product-layer backtest metrics are not authoritative live broker/exchange data.
3. Broker connectivity is currently a read-only product surface. Broker settings explicitly keep READ_ONLY_SYNC; the Prisma BrokerConnection model defaults autonomous execution to false.
4. Personal Quant OS runtime is not evidenced as implemented. Executive/agent role definitions and a proposed workflow blueprint exist, but persistent agent execution, agent identity, tool permissioning, durable workflow state and approval control plane are absent from the inspected application module/schema inventory.
5. The persistence schema is an individual-user product foundation, not a completed multi-tenant SaaS model. The inspected Prisma schema has 17 models and one migration; no Tenant/Organization, workspace-layout, agent-task, approval, order/fill, provider-entitlement or data-subscription model appears in that schema.
6. There are release-blocking security items to address before adding multi-user AI and broker capabilities. Static code inspection finds unverified WebSocket room joining, OTP demo-code exposure, automatic verification of unverified users at login, and a market-tick ingestion route that accepts caller-supplied provider payloads after basic authentication.
7. Production delivery foundations are incomplete in the inspected tree. No GitHub Actions workflow, Dockerfile or Compose file was found. This is a repository-tree observation, not proof that no external deployment configuration exists.
8. Test evidence is uneven across layers. The Python research suite has 45 test modules; the NestJS API has 7 spec files; the Next.js app has 2 spec files; the retained Vite dashboard has 4 test files. The current test suites were not executed for this audit.

## 2. Audit method and evidence boundary

### 2.1 Inspected repository inventory

The GitHub recursive tree returned 724 tree entries at the audit point. The following inventory counts are source-tree counts:

| Area | Observed count |
|---|---:|
| Next.js App Router page.tsx files | 74 |
| Trader route-group page files | 61 |
| Auth page files | 5 |
| Onboarding page files | 1 |
| Public/welcome/system page files | 6 |
| Root app page files | 1 |
| NestJS controllers | 14 |
| NestJS HTTP route decorators in those controllers | 100 |
| NestJS module files under apps/api/src/modules | 14 |
| NestJS service files under apps/api/src | 23 |
| Shared contract source files under packages/contracts/src | 11 |
| Python source files under src/ | 101 |
| Python test modules matching tests/test_*.py | 45 |
| Python test support files (conftest.py and helpers) | 4 |
| NestJS API spec files | 7 |
| Next.js app spec files | 2 |
| Legacy Vite dashboard test files | 4 |
| Prisma models | 17 |
| Prisma enums | 3 |
| Prisma SQL migration files | 1 |
| .github/workflows files | 0 found |
| Dockerfile / Compose files | 0 found |

The 74 Next.js page files are not 74 unique product capabilities. They include authentication, onboarding, system/error and trader-area routes. The earlier ADR-0031 target of 69 screens is a product-design target; route-file count and designed-screen count are different measures.

### 2.2 Source files reviewed directly

The audit inspected the current main-branch tree and representative source including:

- README.md
- package.json, apps/web/package.json, apps/api/package.json
- apps/api/src/app.module.ts, apps/api/src/main.ts
- NestJS controllers for auth, dashboard, markets, AI scanner, quant intelligence, portfolio, trade planner, research, settings, system, watchlists, notifications, journal and onboarding
- apps/api/src/modules/market-data/market-data-provider.service.ts
- apps/api/src/modules/markets/markets.service.ts
- apps/api/src/modules/portfolio/portfolio.service.ts
- apps/api/src/modules/research/research.service.ts
- apps/api/src/modules/workers/background-workers.service.ts
- apps/api/src/modules/intelligence/model-registry.service.ts
- apps/api/src/modules/auth/auth.service.ts and auth.controller.ts
- apps/api/src/common/auth.guard.ts, env.config.ts
- apps/api/src/realtime/realtime.gateway.ts
- apps/api/src/persistence/persistence.service.ts
- apps/api/prisma/schema.prisma and apps/api/prisma/migrations/0001_init/migration.sql
- apps/api/src/ml-bridge/ml-bridge.service.ts
- Python package structure, tests and research documentation
- docs/adr/ADR-0031-trader-king-platform-stack.md
- docs/research/FINANCE_AI_TRADING_SYSTEM_DESIGN.md
- docs/research/MPFM_AUTONOMOUS_MULTI_AGENT_EXECUTION_BLUEPRINT.md
- docs/research/MARKET_DATA_AND_BROKER_INTEGRATION.md

No claim that a fresh test/build passed should be inferred from historical QA reports.

---

## 3. Frontend route inventory

### 3.1 Route-group summary

| Route group | Page files | Main purpose |
|---|---:|---|
| (auth) | 5 | Sign-in, registration, verification and password recovery |
| (onboarding) | 1 | Initial account setup |
| (public) | 6 | Welcome and system/availability states |
| (trader) | 61 | Main Trader King product experience |
| Root | 1 | Application entry |
| **Total** | **74** | Page files in the inspected App Router tree |

### 3.2 Auth, onboarding and public routes

**Authentication**
- /login
- /register
- /verify
- /forgot-password
- /reset-password

**Onboarding**
- /setup

**Public and system states**
- /welcome
- /system/maintenance
- /system/offline
- /system/session-expired
- /system/unauthorized
- /system/unavailable

**Root**
- /

### 3.3 Trader-area routes

**Command/dashboard and general**
- /dashboard
- /about
- /support
- /alerts
- /charts
- /futures
- /market-depth
- /notifications
- /options-chain
- /analysis/technical
- /instruments/:symbol

**AI scanner and intelligence (8)**
- /ai/scanner
- /ai/scanner/filters
- /ai/scanner/universe
- /ai/opportunities
- /ai/opportunities/:id
- /ai/analysis/:symbol
- /ai/forecast/:symbol
- /ai/news-impact

**Markets (6)**
- /markets/overview
- /markets/indices-sectors
- /markets/breadth
- /markets/movers
- /markets/screener
- /markets/economic-calendar

**Portfolio (8)**
- /portfolio
- /portfolio/allocation
- /portfolio/holdings
- /portfolio/orders
- /portfolio/performance
- /portfolio/positions
- /portfolio/positions/:id
- /portfolio/risk-events

**Trade planning (6)**
- /planner
- /planner/levels
- /planner/review
- /planner/risk-calculator
- /planner/scenarios
- /planner/tracker

**Research and strategy (8)**
- /research/strategies
- /research/strategies/new
- /research/strategies/:id
- /research/backtests/new
- /research/backtests/:id
- /research/compare
- /research/philosophies
- /research/reports

**Journal (5)**
- /journal
- /journal/:id
- /journal/ai-review
- /journal/analytics
- /journal/insights

**Watchlists (2)**
- /watchlists
- /watchlists/manage

**Settings (7)**
- /settings/profile
- /settings/brokers
- /settings/data-sources
- /settings/data-permissions
- /settings/risk
- /settings/notifications
- /settings/security

### 3.4 Frontend coverage assessment

The current Trader King interface has a broad trading workflow surface. The combined Personal Quant OS experience still requires new screens or extensions for:

- Executive Command Center and CEO Desk.
- Executive Council and individual officer workspaces.
- Specialist-agent directory and agent detail/permissions.
- Durable workflow monitor and agent run history.
- Clarification and approval center.
- Research evidence/memory/knowledge workspace.
- Model governance and independent validation views.
- Data entitlement administration and source contract status.
- System-wide risk/policy control centre.
- Full infrastructure/SRE and incident workflows.
- Custom workspace editor, saved layouts and widget library.
- Voice interaction and multimodal assistant states.

The existence of route files does not establish UI completeness, usability, accessibility or working backend integration. The Next.js app tree currently has only two .spec files; route-by-route component and end-to-end coverage is a significant QA gap.

---

## 4. Backend API inventory

### 4.1 Controller and HTTP-handler count

The current API sets the global prefix to /api/v1. Swagger is configured at api/docs. The inspected controller decorators total 100 HTTP handlers across 14 controllers.

| Controller | Handler count | Main responsibilities |
|---|---:|---|
| AuthController | 10 | Registration, login, demo login, OTP, password reset, session and logout/refresh |
| OnboardingController | 2 | Read and save onboarding |
| DashboardController | 1 | Dashboard summary aggregation |
| MarketsController | 12 | Overview, indices, breadth, movers, calendar, screener, instrument, candles, technicals, depth, options and futures |
| WatchlistsController | 6 | Watchlist CRUD and symbol membership |
| AiScannerController | 5 | Scanner, configuration, opportunities and symbol analysis |
| TradePlannerController | 4 | Plan retrieval/creation, risk calculation and status |
| PortfolioController | 7 | Portfolio, positions, holdings, orders and risk events |
| NotificationsController | 11 | Notifications, alerts and notification preferences |
| ResearchController | 6 | Strategies, backtest history/run and philosophies |
| JournalController | 4 | Journal CRUD/read and analytics |
| SettingsController | 12 | Profile, brokers, data sources, risk, sessions, permissions and export |
| SystemController | 5 | Health, liveness, readiness, about and FAQ |
| QuantIntelligenceController | 15 | Security master, calendar, tick ingestion, history, corporate actions, MPFM, models, workers and metrics |
| **Total** | **100** | Decorated HTTP handlers |

Handler counts are based on Get/Post/Put/Patch/Delete decorators in the inspected controller files. They are not proof that all endpoints have comprehensive authorization, persistence, integration or E2E tests.

### 4.2 Existing top-level API modules

The NestJS application currently registers these 14 module files:

- auth
- onboarding
- markets
- watchlists
- ai-scanner
- trade-planner
- portfolio
- notifications
- research
- journal
- settings
- dashboard
- system
- quant-core

Other infrastructure modules include persistence, ML bridge and real-time gateway. QuantCoreModule is marked global and exports a broad group of quant, market-data, model-registry and worker providers. This is a current dependency-management concern: its responsibilities should be narrowed gradually behind explicit module contracts, not by a disruptive mass move.

### 4.3 API foundations already present

- Global /api/v1 prefix.
- NestJS throttler global guard.
- Helmet.
- Cookie parser.
- Configurable CORS.
- Structured correlation middleware.
- Problem-details exception filter.
- Zod validation pipes on selected request bodies.
- Swagger/OpenAPI generation.
- HTTP auth guard checks JWT validity and persisted session state.
- Socket.IO real-time namespace at /realtime.
- Typed HTTP bridge to the Python FastAPI research engine.

These are useful foundations, but they do not eliminate the specific security findings in Section 8.

---

## 5. Python research-engine baseline

### 5.1 Existing source domains

The inspected Python tree contains 101 source files grouped across:

- src/api
- src/backtest
- src/cleaning
- src/config
- src/core
- src/data
- src/dataset
- src/drift
- src/ensemble
- src/features
- src/labels
- src/logging
- src/model
- src/multimodal
- src/operations
- src/pipeline
- src/registry
- src/retraining
- src/temporal

The repository also has Python CLI entry points for ingestion, pipeline, features, labels, dataset, models, temporal model, ensemble, backtesting, registry, drift, retraining, operations and FastAPI startup.

### 5.2 Existing research capabilities evidenced by source/docs

- Historical Yahoo Finance daily/weekly/monthly ingestion adapter.
- Raw/interim/processed file-based data lifecycle.
- Data normalization and validation.
- Cleaning, quality scoring and audit.
- Corporate-action adjustment support.
- 52 approved MVP feature definitions and feature-set versions.
- UP/DOWN/HOLD labels.
- Chronological dataset split and immutable dataset artifacts.
- Logistic regression and random forest baselines.
- Temporal LSTM experiment.
- Ensemble and calibration experiment.
- Static and walk-forward backtesting.
- Slippage/cost scenarios.
- Research-only FastAPI inference and read endpoints.
- Incremental pipeline with watermarks and locks.
- Drift monitoring.
- Candidate retraining and promotion gates.
- Model registry and rollback.
- Operations health model.
- Point-in-time fundamentals/events data contract using event/publication/ingestion/availability timestamps.

### 5.3 Research constraints retained

- Yahoo adapter documents 1d, 1wk and 1mo only; it is not an intraday or live feed.
- Original historical E2E evidence was AAPL daily research; do not generalize it to all instruments/markets.
- Weak and negative model results must remain visible.
- Candidate models are not automatically promoted.
- No licensed production fundamentals/news source was evidenced as approved in the current multimodal research baseline.
- The Python API is documented as RESEARCH mode; it does not provide live broker order execution.

### 5.4 Test inventory

The tree contains 45 Python test_*.py modules plus four test-support files. This is a meaningful research-engine test foundation, but the suite was not rerun for this audit.

---

## 6. Database and persistence audit

### 6.1 Current Prisma schema

The inspected apps/api/prisma/schema.prisma contains 17 models:

1. User
2. UserSession
3. OtpChallenge
4. OnboardingProfile
5. Watchlist
6. WatchlistItem
7. TradePlan
8. Position
9. Notification
10. AlertRule
11. Strategy
12. JournalEntry
13. BrokerConnection
14. RiskPreference
15. NotificationPreference
16. DataPermission
17. AuditLog

It contains three enums: DecisionState, SetupDirection and NotificationSeverity. One SQL migration was present in the inspected migration tree.

### 6.2 Current strengths

- User ownership is represented on many product records through userId.
- Foreign keys and cascading relationships exist on several user-scoped records.
- Financial quantities use PostgreSQL Decimal columns in several models rather than relying exclusively on binary floating-point.
- Session, OTP, notification, broker connection and audit metadata models exist.
- Risk and notification preferences are represented as persisted product concepts.

### 6.3 Gaps against the target platform

The inspected schema does not contain dedicated first-class models for:

- Tenant/Organization and tenant membership.
- Workspace definitions, saved layouts, widget configurations and workspace-specific themes/density.
- Agent role versions, agent identities, agent tasks, agent runs, tool grants and memory/evidence records.
- Durable workflow executions, schedules, retry state and approval signals.
- Clarification requests and separate approval records.
- Broker credential-vault references, token lifecycle and provider capability snapshots.
- Broker accounts, order intents, orders, fills, execution events and reconciliation breaks.
- Provider entitlements, data products, contracts, allowed use cases, retention and audit evidence.
- Canonical instrument identity and provider-specific instrument mappings as relational domain models.
- Data ingestion runs and source lineage in the product database.
- Strategy versions, experiment references and model approval history as first-class relational relationships.
- Dedicated market-data event storage or analytical time-series tables.

These may live in Python artifact storage or in-memory code today, but they are not represented as first-class product schema entities in the inspected Prisma schema.

### 6.4 Persistence implementation concern

PersistenceService currently selects between Prisma and a local JSON store internally. When PostgreSQL is requested but the connection fails, the inspected implementation logs a warning and falls back to local JSON. This is convenient for development; production should fail closed when PostgreSQL is required rather than silently starting with a local file-backed store.

The next persistence refactor should introduce repository interfaces and explicit environment policy while preserving the existing dev behavior. The local JSON store must never be treated as production multi-user persistence.

---

## 7. Data provenance and financial-result audit

This is one of the highest-priority product-integrity areas.

### 7.1 Market overview

MarketsService imports INSTRUMENTS_CATALOG and constructs market overview/movers/breadth from that catalogue. The inspected breadth response contains literal advances, declines, ratios and trend-series values; commodity, forex and crypto examples are also literal catalogue-style values. Candles can fall back to explicitly marked demo provenance.

**Conclusion:** The current market overview is partly catalogue/demo driven. It is not evidence of an exchange-wide licensed live market feed.

### 7.2 Market-data provider

MarketDataProviderService currently defines:

- finance-ai-bridge, which derives the last price and volume from the Python candle bridge.
- demo-reference-feed, which reads catalogue prices and labels provenance as DEMO.

For the bridge adapter, bid and ask are calculated around the last candle close. These are illustrative derived values, not exchange-sourced bid/ask quotes or order-book depth. The service's latest-tick, sequence and deduplication maps are in process memory.

**Required correction:** Do not display synthesized bid/ask as actual market depth. Keep provenance and quote-type semantics explicit. Production ingestion needs source-authenticated adapters, durable event/sequence handling and freshness/recovery behavior.

### 7.3 Portfolio service

PortfolioService currently calculates holdings using INSTRUMENTS_CATALOG, assigns cashAvailable as a literal value and returns example day/overall P&L, order history, equity curve and risk events. Its response explicitly sets provenance: DEMO.

**Conclusion:** The current portfolio endpoint must be treated as demo/example portfolio data until real broker reconciliation is implemented. The constants must not be presented as a user's actual funds or holdings.

### 7.4 Product-layer backtest service

The inspected product ResearchService contains a simplified OHLCV simulation path. The reviewed code assigns fixed prediction-probability values to simulated trades and derives walk-forward window returns through fixed proportions of the aggregate return. This differs from the authoritative Python research backtest and its versioned artifacts.

**Required correction:** Clearly distinguish a product demo/simplified simulation from a validated research-engine backtest. The UI should reference the Python run ID, dataset/model/strategy versions and artifact when showing authoritative research results. Avoid fabricated probability/calibration fields.

### 7.5 Background workers

BackgroundWorkersService starts a process-local 60-second interval, evaluates only the first small slice of INSTRUMENTS_CATALOG, and loads the seeded demo@traderking.ai user for alert evaluation. Job status and deduplication state are in memory.

**Conclusion:** This is a bounded development worker, not a durable all-user market-monitoring scheduler. It must not be described as 24/7 autonomous market coverage. For production, use tenant/user-scoped subscriptions, durable scheduling, provider streaming, workload partitioning and persistent job state.

---

## 8. Security and governance findings

The following are source-review findings. They are not claims that an attack has been executed. They require fixes and regression/security tests before a multi-user or externally accessible release.

### SEC-001 — WebSocket room membership trusts client-supplied user IDs

**Severity:** Critical for any multi-user deployment  
**Evidence:** apps/api/src/realtime/realtime.gateway.ts

handleConnection reads client.handshake.auth.userId and joins user:<userId>. The subscribe:user and subscribe_user events also accept a payload userId and join that room. The inspected gateway does not verify a signed session/JWT or derive the room identity from a verified principal.

**Risk:** A client may request another user's notification room and receive events emitted to that room.

**Required remediation:**
1. Authenticate Socket.IO handshake using the same trusted session/JWT mechanism as HTTP.
2. Derive user/tenant identity from a verified token/session on the server.
3. Remove arbitrary userId subscription events; at most permit joining the caller's own room.
4. Add negative cross-user room tests and unauthenticated connection tests.
5. Add revocation/expiry handling for long-lived socket sessions.

### SEC-002 — OTP demo plaintext is returned by account endpoints

**Severity:** High; production release blocker unless strictly dev-gated  
**Evidence:** apps/api/src/modules/auth/auth.service.ts, auth.controller.ts

The inspected registration, resend-OTP and forgot-password service response types include demoOtpCode, populated from issueOtp. No NODE_ENV guard was visible in the reviewed code paths.

**Risk:** Returning the one-time code in the same API response defeats out-of-band possession verification if those paths are exposed in a production deployment.

**Required remediation:**
1. Remove OTP plaintext from production API response schemas.
2. Deliver the code through a real verified channel provider.
3. Keep any local-development OTP display behind an explicit development-only adapter and environment guard.
4. Apply identifier-aware throttling, attempt limits, generic account-enumeration-safe responses and abuse monitoring.
5. Add production-config tests proving the code cannot be serialized to the client.

### SEC-003 — Login marks unverified users as verified

**Severity:** High  
**Evidence:** apps/api/src/modules/auth/auth.service.ts, login()

After a valid password check, the inspected login path updates a user with verified=false to verified=true and continues to create a session. This bypasses the registration OTP verification flow.

**Required remediation:**
1. Reject or restrict login for unverified accounts.
2. Require successful OTP challenge consumption before verification state changes.
3. Do not mutate verification state during password authentication.
4. Add a regression test for valid password + unverified account.
5. Add tests for expired, replayed, wrong-purpose and already-consumed OTP challenges.

### SEC-004 — Authenticated market-tick endpoint accepts caller-supplied provider data

**Severity:** High for integrity of shared market intelligence  
**Evidence:** apps/api/src/modules/quant-core/quant-intelligence.controller.ts, market-data-provider.service.ts

POST /api/v1/market-data/ticks requires AuthGuard, but the request body is a caller-supplied MarketTickEvent. The inspected ingestion method checks basic price/volume validity, deduplication and sequence behavior; it does not evidence a verified upstream provider identity/signature for the submitting caller.

**Risk:** An ordinary authenticated client may inject fabricated market ticks into shared in-memory market state, potentially influencing downstream decision-support outputs.

**Required remediation:**
1. Remove this route from ordinary user access or require a provider-specific machine identity/signature.
2. Validate provider ID against an enabled adapter and entitlement registry.
3. Validate instrument/exchange mapping and timestamp bounds.
4. Apply rate limits and source-specific sequence validation.
5. Store provenance and raw event evidence.
6. Test that a normal user session cannot inject market data.

### SEC-005 — Candidate model promotion trusts a request-body approval boolean

**Severity:** High before shared-user model governance  
**Evidence:** quant-intelligence.controller.ts, model-registry.service.ts

POST /api/v1/intelligence/models/:id/promote is authenticated, and the controller forwards Boolean(body.approvedByHuman) plus the caller's email as reviewer ID. The in-memory registry then promotes when that boolean and reviewer ID are present. No separate reviewer role/permission check or persisted approval record is evidenced in the inspected path.

**Risk:** In a multi-user deployment, an ordinary authenticated user could claim human approval by setting a request-body boolean.

**Required remediation:**
1. Use server-side role/permission checks for a designated reviewer/owner.
2. Create a persisted approval record with actor, scope, target model/version, evidence and timestamp.
3. Bind promotion to an immutable validation artifact and exact model checksum/version.
4. Preserve the previous approved model and rollback atomically.
5. Add negative tests for non-reviewer users and client-forged approval fields.

### SEC-006 — Demo login and demo seed require production gating

**Severity:** High before public deployment  
**Evidence:** auth.controller.ts, auth.service.ts, persistence/seed-data.ts

A POST /auth/demo-login route invokes a seeded demo-user lookup. The seed file contains a known demo identity and a fixed demo password hash. The inspected controller does not show an environment gate around the route.

**Required remediation:** Disable demo login and demo seeding in production builds/environments; test that the endpoint returns unavailable in production and that no demo identity is created.

### SEC-007 — PostgreSQL connection failure silently falls back to local JSON

**Severity:** High for production data integrity/availability  
**Evidence:** apps/api/src/persistence/persistence.service.ts

When PERSISTENCE_MODE=postgres is requested but Prisma connection fails, the service logs a warning and selects the local JSON store.

**Risk:** A production deployment may appear to start while writes land in ephemeral/local storage rather than the expected transactional database.

**Required remediation:** Fail closed in production when PostgreSQL is required. Keep fallback only for explicit local development mode. Expose readiness as not-ready when required persistence is unavailable.

### SEC-008 — Production cookie and session hardening needs a full review

**Severity:** Medium / pre-production hardening  
**Evidence:** auth.controller.ts, env.config.ts, auth.guard.ts

The access cookie is HttpOnly and SameSite=Lax; Secure depends on COOKIE_SECURE. The environment schema has a production check for the default access JWT secret. A complete production policy should also require secure cookies, strong secret rotation, consistent CSRF strategy for cookie-authenticated state changes, token/session revocation behavior and appropriate refresh-token design.

**Required remediation:** Define and test production-only config invariants; do not rely on optional deployment convention.

---

## 9. Architectural and product gaps

| ID | Finding | Evidence / implication | Priority |
|---|---|---|---|
| ARCH-001 | QuantCoreModule is global and exports many domain services | Broad module coupling makes ownership and independent modification harder | High |
| ARCH-002 | PersistenceService combines PostgreSQL and JSON file behavior | Persistence policy and domain repositories are not cleanly isolated | High |
| ARCH-003 | NestJS model registry is an in-memory hardcoded catalogue | Do not create a second authoritative model registry alongside Python registry | High |
| ARCH-004 | Market tick and worker state is process-local | Not durable or shared across multiple API replicas | High |
| ARCH-005 | No durable AI agent runtime is present in inspected modules | Personal Quant OS needs a new bounded control plane | High |
| ARCH-006 | No tenant/organization model in Prisma schema | Multi-user SaaS isolation is not yet a complete domain capability | High |
| ARCH-007 | No workspace-layout persistence models | Drag/drop saved workspace requirements are not backed by visible schema | Medium |
| ARCH-008 | No first-class approvals/clarifications or agent workflow records | CEO/agent authorization needs persisted state and audit | High |
| ARCH-009 | No first-class broker account/order/fill/reconciliation schema | Current broker screen is read-only; future execution design needs richer data model | High |
| ARCH-010 | No provider-entitlement/contract registry model | Data rights are documented but not enforced through a complete product registry | High |
| ARCH-011 | Product backtest service and Python authoritative backtest are separate | Requires a single run/artifact contract and provenance semantics | High |
| ARCH-012 | No CI workflow or container definition found in Git tree | Repeatable CI/deployment process remains to be established | Medium |
| ARCH-013 | Full tenant-aware authorization and MFA are not evidenced end-to-end | User records exist; enterprise access model needs explicit design/testing | High |
| ARCH-014 | No repository-level LICENSE file was present in the inspected root tree | Reuse/redistribution rights remain unspecified | Medium |

---

## 10. Recommended remediation and extension order

This order protects existing functionality and addresses the most consequential risks before adding autonomous capabilities.

### Gate 0 — Freeze and baseline

- Record exact main-branch commit and dependency lockfile.
- Run and archive Python, NestJS, Next.js and Vite dashboard test/build results.
- Record database migration status in an actual provisioned test database.
- Add regression tests around current known-good research workflows.
- Create a capability-to-source map for all 74 routes, 100 API handler declarations and existing Python modules.

**Exit:** A reproducible baseline report with measured test/build status.

### Gate 1 — Security and data-integrity blockers

- Secure real-time Socket.IO room membership.
- Remove production OTP plaintext responses and verify login/OTP state transitions.
- Gate demo login and demo seed.
- Authenticate provider tick ingestion using machine/provider identity.
- Replace request-body approval boolean with server-side reviewer authorization and persisted approval.
- Make required production PostgreSQL fail closed.
- Verify production cookie, CORS, CSRF and secret invariants.

**Exit:** Security regression and negative authorization tests pass.

### Gate 2 — Data truth and canonical integration

- Introduce explicit data provenance types: REALTIME_LICENSED, DELAYED_LICENSED, HISTORICAL_LICENSED, BROKER_ACCOUNT, RESEARCH_ENGINE, PAPER, DEMO, UNAVAILABLE.
- Separate model-engine connection health from market-feed provenance.
- Remove or visibly isolate hardcoded market breadth/portfolio/order/backtest data.
- Preserve the two integration planes: broker/account versus market-data provider.
- Create provider capability and entitlement registry.
- Standardize instrument identity and timestamp contracts.

**Exit:** No demo/catalogue values can be mistaken for live/authoritative user data.

### Gate 3 — Modular extension foundation

- Narrow the global QuantCore provider surface.
- Introduce repository interfaces without changing existing product behavior.
- Define stable ports/adapters and versioned contracts.
- Define domain event ownership and idempotent event handlers.
- Add feature flags and configuration registry.
- Avoid introducing Kafka/ClickHouse/Temporal until the corresponding functional requirement and operational need are validated.

**Exit:** New integration can be added without importing provider SDK into quant/business domain code.

### Gate 4 — Personal Quant OS

- Agent role registry: 10 executive and 18 specialist identities.
- Agent identity, permissions and tool policy.
- Durable task/workflow runtime and evidence store.
- Research memory with user scope, provenance and retention.
- Clarification and approval center.
- Agent evaluation, budget and audit.
- CEO orchestration that cannot bypass CRO/CCO/CISO controls.

**Exit:** A bounded research workflow can survive restart, enforce role permissions and produce a reproducible evidence bundle.

### Gate 5 — Product workspaces and multi-user readiness

- Executive Command Center and CEO Desk.
- Saved drag-and-drop workspace layouts.
- Theme and adaptive density preferences.
- Research and agent workspaces.
- Multi-tenant data isolation and permission tests.
- Production deployment, observability, backup/restore and incident runbooks.

**Exit:** Feature acceptance and security testing demonstrate the intended user/tenant boundaries.

### Gate 6 — Paper/shadow and any future execution review

- Market replay and paper portfolio state.
- Strategy-level order intent and simulated fills.
- Risk gate and kill-switch tests.
- Broker capability-specific testing.
- Current exchange/broker/legal review.
- Separate ADR before any live execution architecture is implemented.

**Exit:** Paper/shadow evidence and independent approval; live capability remains disabled until all separate conditions are met.

---

## 11. Next audit tasks

This audit is a repository baseline, not the final exhaustive code review. The next pass must produce:

1. Route-by-route page audit: page implementation, data source, states, interaction and test evidence.
2. Endpoint-by-endpoint API audit: auth guard, DTO/Zod validation, persistence, data provenance, rate limit and error behavior.
3. Prisma model/field and migration audit, including ownership, indexes and tenant isolation.
4. Python module dependency and public contract audit.
5. ML bridge endpoint/schema compatibility audit.
6. Broker/provider adapter gap analysis with data-rights constraints.
7. Frontend accessibility, responsive and performance audit.
8. Threat model and security test plan.
9. Build/test execution report from a reproducible checkout.
10. Updated Capability Register links to exact source files, tests and acceptance evidence.

---

## 12. Source references

### Repository architecture and implementation
- [Root README](../../README.md)
- [ADR-0031 — Trader King Platform Stack](../adr/ADR-0031-trader-king-platform-stack.md)
- [Current State](../CURRENT_STATE.md)
- [NestJS application module](../../apps/api/src/app.module.ts)
- [NestJS bootstrap](../../apps/api/src/main.ts)
- [Prisma schema](../../apps/api/prisma/schema.prisma)
- [Prisma initial migration](../../apps/api/prisma/migrations/0001_init/migration.sql)
- [Authentication service](../../apps/api/src/modules/auth/auth.service.ts)
- [Authentication controller](../../apps/api/src/modules/auth/auth.controller.ts)
- [Auth guard](../../apps/api/src/common/auth.guard.ts)
- [Real-time gateway](../../apps/api/src/realtime/realtime.gateway.ts)
- [Market-data provider service](../../apps/api/src/modules/market-data/market-data-provider.service.ts)
- [Markets service](../../apps/api/src/modules/markets/markets.service.ts)
- [Portfolio service](../../apps/api/src/modules/portfolio/portfolio.service.ts)
- [Product research service](../../apps/api/src/modules/research/research.service.ts)
- [Background workers](../../apps/api/src/modules/workers/background-workers.service.ts)
- [Python ML bridge](../../apps/api/src/ml-bridge/ml-bridge.service.ts)

### Product and research documentation
- [Master Product Charter](MASTER_PRODUCT_CHARTER.md)
- [Target Architecture](TARGET_ARCHITECTURE.md)
- [Capability Register](CAPABILITY_REGISTER.md)
- [Research & Regulatory Baseline](RESEARCH_AND_REGULATORY_BASELINE.md)
- [Market Data & Broker Integration Research](../research/MARKET_DATA_AND_BROKER_INTEGRATION.md)
- [MPFM Trading System Design](../research/FINANCE_AI_TRADING_SYSTEM_DESIGN.md)
- [Personal Quant OS Multi-Agent Blueprint](../research/MPFM_AUTONOMOUS_MULTI_AGENT_EXECUTION_BLUEPRINT.md)
- [Development Backlog](../research/DEVELOPMENT_BACKLOG.md)

---

**Audit conclusion:** The repository is a substantial working foundation, but it is not yet the complete autonomous, multi-user, live-broker or institution-ready Trader King vision. Preserve the existing research core, fix the security/data-integrity blockers, and extend through versioned domain contracts and provider adapters. Do not replace the codebase or claim production capability based on UI/demo paths alone.
