# Trader King — API Endpoint-by-Endpoint Audit

**Repository:** https://github.com/rudraksha127/Finance-Ai  
**Branch:** main · **Audit date:** 2026-11-29  
**API prefix:** /api/v1  
**Status:** Static controller/service audit; runtime contract and authorization tests pending

> This document enumerates the 100 HTTP handlers found in 14 NestJS controller files. It records source-level behavior, not a successful runtime test of every route. The route tables intentionally distinguish authentication, request validation and actual data-source maturity.

---

## 1. Executive summary

| Measure | Inspected result |
|---|---:|
| NestJS controller files | 14 |
| HTTP route handlers | 100 |
| Handlers protected by AuthGuard | 83 |
| Handlers without AuthGuard | 17 |
| Handlers with an explicit ZodValidationPipe | 20 |
| Handlers without explicit Zod request validation | 80 |
| Controller-level AuthGuard | 11 controllers |
| Additional method-level AuthGuard | 2 handlers in AuthController and 11 in QuantIntelligenceController |
| Broker OAuth/account-sync endpoints | 0 identified |
| Dedicated order placement/amend/cancel endpoints | 0 identified |

The 17 handlers without AuthGuard are not automatically vulnerabilities: several are public login, liveness, security-master or exchange-calendar endpoints. They still need explicit exposure and rate/data-rights review.

The 20 routes with ZodValidationPipe have runtime schema validation. Inline TypeScript body types, interfaces and compile-time annotations are not equivalent to runtime validation. No global NestJS ValidationPipe was found in the inspected bootstrap.

### Main findings

1. **Auth boundaries are inconsistent by design:** most API controllers are class-guarded; AuthController protects only logout and refresh; SystemController is public; QuantIntelligenceController protects selected methods individually.
2. **Scanner configuration is shared process state:** the scanner controller does not pass the authenticated user ID to updateConfig or scan configuration. A per-user preference endpoint must not mutate a singleton for all users.
3. **Market and derivatives endpoints are predominantly reference/demo-backed:** market breadth, movers, L2 depth, options chain and futures examples are synthesized or hardcoded in MarketsService.
4. **Portfolio endpoints return demo values:** cash, orders, equity curve and risk events are not proof of broker-sourced data.
5. **There are no broker authorization or account-sync routes in this controller inventory:** broker settings only expose saved connection metadata and READ_ONLY_SYNC/DISCONNECTED mode toggling.
6. **Several operational and governance endpoints rely only on a normal authenticated session:** worker execution, model promotion and system metrics have no evidenced operator/reviewer role gate.
7. **Backtest history is held in process memory in ResearchService:** it is not a durable API resource and can be lost on restart or split across replicas.
8. **Some bodies/queries are only TypeScript-typed or manually coerced:** runtime validation and numeric/enum constraints need to be made consistent.

---

## 2. Route authentication and validation model

### 2.1 Authentication policy observed

- Controller-level AuthGuard protects all handlers in markets, watchlists, AI scanner, dashboard, trade planner, portfolio, notifications, research, journal, settings and onboarding controllers.
- AuthController has no class-level AuthGuard. Only POST /auth/logout and POST /auth/refresh use method-level AuthGuard.
- SystemController has no AuthGuard on its five handlers.
- QuantIntelligenceController has no class-level AuthGuard. Four security-master/calendar handlers are public; eleven other handlers apply method-level AuthGuard.
- AuthGuard validates the JWT signature and checks the persisted session is present, not revoked and not expired.

### 2.2 Runtime input validation observed

ZodValidationPipe is explicitly used on 20 handlers:

| Controller | Routes with ZodValidationPipe |
|---|---|
| Auth | POST /auth/register; POST /auth/login; POST /auth/otp/verify; POST /auth/otp/resend; POST /auth/forgot-password; POST /auth/reset-password |
| Onboarding | PUT /onboarding |
| AI scanner | PUT /ai/scanner/config |
| Watchlists | POST /watchlists; PATCH /watchlists/:id |
| Trade planner | POST /trade-planner/calculate-risk; POST /trade-planner |
| Portfolio | POST /portfolio/positions (controller-local Zod schema) |
| Notifications | POST /alerts; PUT /settings/notifications |
| Research | POST /research/strategies; POST /research/backtests/run |
| Journal | POST /journal |
| Settings | PUT /settings/profile; PUT /settings/risk |

Other endpoints use no body, manually read query strings, or accept inline TypeScript body types without an explicit runtime schema. Examples include market tick ingestion, model promotion, broker mode updates, data-permission updates, status toggles and notification read-state changes.

**Required baseline:** every query and body should have a runtime contract with bounds, enums, normalization and unknown-key policy. The authenticated principal and tenant scope must always come from verified server context, not the payload.

---

## 3. Complete endpoint inventory

All paths below are relative to /api/v1. “Authenticated” means AuthGuard is present in the controller or on the method. “Public” means there is no AuthGuard on the handler; it does not mean that the route should necessarily remain public in production.

### 3.1 Authentication — 10 handlers

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| POST /auth/register | Public | registerSchema | Registration returns demoOtpCode in the response; remove plaintext OTP from production. Throttle: 10/min. |
| POST /auth/login | Public | loginSchema | Password login currently upgrades verified=false users; fix verification gate. Throttle: 15/min. |
| POST /auth/demo-login | Public | No body | Demo account login; no route-specific throttle or visible production disable gate. |
| POST /auth/otp/verify | Public | verifyOtpSchema | Purpose-bound OTP flow; no route-specific throttle. Add abuse and replay tests. |
| POST /auth/otp/resend | Public | resendOtpSchema | Response includes demoOtpCode; in-process cooldown. Throttle: 6/min. |
| POST /auth/forgot-password | Public | forgotPasswordSchema | Response includes demoOtpCode; ensure enumeration-safe response and out-of-band delivery. Throttle: 8/min. |
| POST /auth/reset-password | Public | resetPasswordSchema | Reset token is held in a process-local Map; make single-use state durable/shared. |
| GET /auth/session | Public optional session introspection | No body | Returns authenticated false when missing/invalid token; confirm consistent session expiry checks and safe response fields. |
| POST /auth/logout | Authenticated | No body | Revokes current persisted session and clears cookie. |
| POST /auth/refresh | Authenticated | No body | Revokes current session and creates a new session/access token. Confirm rotation/revocation and CSRF semantics. |

### 3.2 Onboarding — 2 handlers

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /onboarding | Authenticated | No body | Reads workspace onboarding data using the authenticated user ID. |
| PUT /onboarding | Authenticated | onboardingSchema | Saves onboarding and updates user preferences; Zod validated. |

### 3.3 Dashboard — 1 handler

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /dashboard/summary | Authenticated | No body | Aggregates market overview, fixed breadth, scanner, portfolio demo values and notifications; insight text is literal. Add component-level provenance and stale/degraded states. |

### 3.4 Markets — 12 handlers

All handlers are class-guarded by AuthGuard.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /markets/overview | Authenticated | No body | Index/sector/catalogue values, fixed commodities/forex/crypto and sample events; quote disclaimer says delayed/demo. |
| GET /markets/indices-sectors | Authenticated | No body | Combines overview and hardcoded breadth response. |
| GET /markets/breadth | Authenticated | No body | Breadth numbers and trend series are literal synthetic values. |
| GET /markets/movers | Authenticated | exchange, segment query | Filters INSTRUMENTS_CATALOG; summary counts are fixed. Add query enums and licensed source contract. |
| GET /markets/economic-calendar | Authenticated | country, impact query | Filters ECONOMIC_EVENTS_CATALOG; static catalogue, not a verified live calendar source. |
| GET /markets/screener | Authenticated | string query parameters converted to numbers | Catalogue-backed filtering; validate finite numeric bounds and allowed enum values. |
| GET /markets/instruments/:symbol | Authenticated | symbol path | Catalogue instrument plus candle/fundamental/technical enrichment; ensure all nested fields carry provenance. |
| GET /markets/candles/:symbol | Authenticated | symbol path | Python bridge candles when available; falls back to point-in-time history labelled DEMO. |
| GET /markets/technical/:symbol | Authenticated | symbol path | Delegates to getInstrumentDetail rather than a distinct technical resource contract. |
| GET /markets/depth/:symbol | Authenticated | symbol path | Generates synthetic 10-level bids/asks from catalogue LTP. Explicitly simulated L2; never represent as exchange depth. |
| GET /markets/options-chain/:symbol | Authenticated | symbol path | Uses fixed spot values, generated IV/OI/LTP and derived Greeks; demo/reference only. |
| GET /markets/futures | Authenticated | No body | Returns fixed three-contract example array. Replace with licensed/provider adapter before live use. |

### 3.5 Watchlists — 6 handlers

All handlers are class-guarded by AuthGuard.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /watchlists | Authenticated | No body | Reads current user's workspace; instrument enrichment uses reference catalogue. |
| POST /watchlists | Authenticated | createWatchlistSchema | Creates user-scoped watchlist; Zod validated. |
| PATCH /watchlists/:id | Authenticated | updateWatchlistSchema | Updates an item within the current user's workspace; Zod validated. |
| POST /watchlists/:id/symbols | Authenticated | Inline body { symbol: string } | No explicit runtime schema; add symbol length/format/instrument checks. |
| DELETE /watchlists/:id/symbols/:symbol | Authenticated | Path parameters | User-workspace scoped; validate symbol and path normalization. |
| DELETE /watchlists/:id | Authenticated | Path parameter | User-workspace scoped removal. |

### 3.6 AI scanner — 5 handlers

All handlers are class-guarded by AuthGuard.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /ai/scanner | Authenticated | decision, universe, minScore query | Query values are cast/coerced manually. Scanner combines curated catalogue and a small dynamic subset; reported scanned count is fixed at 2540. |
| PUT /ai/scanner/config | Authenticated | scannerFilterSchema | Zod validated, but config is a singleton service property, not user-scoped. This route changes shared state for all users. |
| GET /ai/opportunities | Authenticated | No body | Calls scan and returns curated/dynamic results; output provenance depends on ML bridge status, not market-data licensing. |
| GET /ai/opportunities/:id | Authenticated | ID path | Curated catalogue and synthesized dynamic opportunity fallback; dynamic fallback copies fields from first catalogue opportunity. |
| GET /ai/analysis/:symbol | Authenticated | Symbol path | Curated symbols receive hardcoded prediction history/news-impact snippets; not verified historical performance evidence. |

### 3.7 Trade planner — 4 handlers

All handlers are class-guarded by AuthGuard.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /trade-planner | Authenticated | No body | Reads current user's plans; expires old plans on read and persists the workspace if changed. |
| POST /trade-planner/calculate-risk | Authenticated | calculateRiskSchema | Deterministic risk calculation; Zod validated. Does not place an order. |
| POST /trade-planner | Authenticated | createTradePlanSchema | Checks user's risk preferences and persists a plan; Zod validated. |
| PATCH /trade-planner/:id/status | Authenticated | Inline body { status } | No runtime schema; validate allowed lifecycle transitions and status enum. |

### 3.8 Portfolio — 7 handlers

All handlers are class-guarded by AuthGuard.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /portfolio | Authenticated | No body | User positions are read from workspace, but response includes DEMO cash, P&L, equity curve, sample orders and risk events. |
| GET /portfolio/positions | Authenticated | No body | Returns positions from getOverview; displayed current price is catalogue-derived where available. |
| POST /portfolio/positions | Authenticated | Controller-local Zod schema | Records a manually entered position; price enrichment uses catalogue values. It is not broker synchronization. |
| GET /portfolio/positions/:id | Authenticated | ID path | Searches positions inside current user's overview/workspace. |
| GET /portfolio/holdings | Authenticated | No body | Returns synthesized holdings from positions and catalogue data, not broker-confirmed holdings. |
| GET /portfolio/orders | Authenticated | No body | Returns sample recentOrders; no broker order-sync endpoint is present. |
| GET /portfolio/risk-events | Authenticated | No body | Returns demo risk events in current portfolio response. |

### 3.9 Notifications and alerts — 11 handlers

All handlers are class-guarded by AuthGuard.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /notifications | Authenticated | category, unreadOnly query | User-scoped notification list. unreadOnly is a literal string comparison. |
| PATCH /notifications/read-all | Authenticated | No body | Marks all current user's notifications read. |
| PATCH /notifications/:id | Authenticated | Inline body { read?: boolean } | No explicit runtime schema; validate boolean and ownership. |
| DELETE /notifications/:id | Authenticated | ID path | User-scoped notification removal. |
| POST /notifications/test | Authenticated | No body | Creates a fixed test notification; avoid describing this as proof of real-time market alert delivery. |
| GET /alerts | Authenticated | No body | Lists current user's alert rules. |
| POST /alerts | Authenticated | createAlertRuleSchema | Creates user-scoped alert; Zod validated. Worker evaluation currently targets demo user only. |
| PATCH /alerts/:id | Authenticated | Inline body { active?: boolean } | No explicit runtime schema; validate boolean and lifecycle. |
| DELETE /alerts/:id | Authenticated | ID path | User-scoped alert removal. |
| GET /settings/notifications | Authenticated | No body | Reads current user's notification preferences. |
| PUT /settings/notifications | Authenticated | notificationPreferencesSchema | Zod validated and user-scoped. |

### 3.10 Research — 6 handlers

All handlers are class-guarded by AuthGuard.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /research/strategies | Authenticated | No body | Reads current user's persisted strategy workspace. |
| GET /research/strategies/:id | Authenticated | ID path | Resolves strategy inside current user's workspace. |
| POST /research/strategies | Authenticated | createStrategySchema | Zod validated and user-scoped. |
| GET /research/backtests | Authenticated | No body | History is held in a process-local Map; when empty, service may create a seeded/demo run. Not durable across restart/replicas. |
| POST /research/backtests/run | Authenticated | runBacktestSchema | Runs product-layer OHLCV simulation; metrics include illustrative values and should not be confused with the Python research engine's authoritative artifact. |
| GET /research/philosophies | Authenticated | No body | Returns static philosophy catalogue. |

### 3.11 Journal — 4 handlers

All handlers are class-guarded by AuthGuard.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /journal | Authenticated | No body | Lists current user's journal entries. |
| GET /journal/analytics | Authenticated | No body | Computes analytics from current user's stored journal entries. |
| GET /journal/:id | Authenticated | ID path | Searches within current user's journal workspace. |
| POST /journal | Authenticated | createJournalEntrySchema | Zod validated and user-scoped. |

### 3.12 Settings — 12 handlers

All handlers are class-guarded by AuthGuard.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /settings/profile | Authenticated | No body | Returns current user's profile and preferences. |
| PUT /settings/profile | Authenticated | updateProfileSchema | Zod validated; persists allowed profile fields and audit event. |
| GET /settings/brokers | Authenticated | No body | Returns stored broker connection metadata; does not establish an OAuth connection. |
| PATCH /settings/brokers/:id | Authenticated | Inline body { mode } | Only toggles READ_ONLY_SYNC/DISCONNECTED; no runtime schema. Service always forces autoOrderExecutionAllowed=false. |
| GET /settings/data-sources | Authenticated | No body | Returns workspace source configuration plus Python bridge status; does not prove market-data provider entitlement or live feed. |
| GET /settings/risk | Authenticated | No body | Reads current user's risk preferences. |
| PUT /settings/risk | Authenticated | updateRiskPreferencesSchema | Zod validated and user-scoped. |
| GET /settings/security/sessions | Authenticated | No body | Lists the current user's active sessions. |
| DELETE /settings/security/sessions/:id | Authenticated | ID path | Checks session belongs to current user before revocation. |
| GET /settings/data-permissions | Authenticated | No body | Reads preference flags; these are not equivalent to provider contractual entitlements. |
| PUT /settings/data-permissions | Authenticated | TypeScript DataPermissionSettings only | No explicit runtime schema in controller; add Zod contract and server-side policy checks. |
| GET /settings/export | Authenticated | No body | Exports account/workspace subset; define export schema, audit, rate/size controls and data classification. |

### 3.13 System and support — 5 handlers

No AuthGuard is applied in SystemController.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /system/health | Public | No body | Exposes API identity, persistence mode and ML bridge connectivity. Minimize externally visible internal state. |
| GET /system/live | Public | No body | Liveness response and process uptime; suitable as a minimal public health check. |
| GET /system/ready | Public | No body | Always returns ready in the inspected method; does not check required dependency health. Redesign readiness semantics. |
| GET /system/about | Public | No body | Product version, execution policy and disclaimers. |
| GET /support/faq | Public | No body | Static FAQ content. |

### 3.14 Quant intelligence and operations — 15 handlers

QuantIntelligenceController has no class-level AuthGuard. Each of the eleven protected routes applies method-level AuthGuard. The first four routes are public.

| Method and endpoint | Access | Request contract | Source-level observation / required action |
|---|---|---|---|
| GET /security-master | Public | exchange, assetClass, universe, search query | Reference instrument search; verify output is limited to data allowed for public exposure. |
| GET /security-master/:symbol | Public | symbol path, optional exchange query | Public instrument resolver; validate exchange enum and symbol normalization. |
| GET /market-calendar | Public | No body | Returns configured exchange calendars. |
| GET /market-calendar/:exchange | Public | exchange path | Validate supported exchange; public reference metadata. |
| GET /market-data/health | Authenticated | No body | Provider ingestion health; consider operator-only detail. |
| POST /market-data/ticks | Authenticated | TypeScript MarketTickEvent only | Critical: ordinary user session can submit event payload; replace with provider/service authentication and runtime schema. |
| GET /historical/:symbol | Authenticated | symbol path, optional asOf query | Defaults asOf to 2099-01-01 when omitted; validate dates, symbol and historical entitlement. |
| GET /corporate-actions | Authenticated | optional symbol query | Returns historical service catalogue; verify provider provenance and entitlement. |
| GET /intelligence/mpfm/:symbol | Authenticated | symbol path | Runs feature engineering, MPFM, philosophy aggregation and decision engine; attach data freshness and model/dataset provenance. |
| GET /intelligence/models | Authenticated | No body | Returns in-memory hardcoded model registry; should be authoritative, versioned and persisted through one registry. |
| POST /intelligence/models/:id/promote | Authenticated | Inline body { approvedByHuman?: boolean } | Critical governance gap: request boolean plus caller email is used as approval; no reviewer role or persisted approval is evidenced. |
| GET /intelligence/news | Authenticated | No body | Returns normalized news service items; verify licensed provider/source and point-in-time evidence. |
| GET /workers/status | Authenticated | No body | Exposes worker state to every authenticated user; restrict to operations role. |
| POST /workers/run-cycle | Authenticated | No body | Triggers system-wide worker cycle for any authenticated user; operations-only or remove from user API. |
| GET /system/metrics | Authenticated | No body | Returns HTTP latency, ingestion and worker metrics; should be operations/admin restricted. |

---

## 4. Controller-to-service and persistence trace

| Domain | Controller/service path | Current state | Durability / authority |
|---|---|---|---|
| Auth | AuthController → AuthService → PersistenceService | Password/session/OTP workflows exist; OTP and verification release blockers documented in threat model | Users/sessions/OTP persisted; failed-login, attempt, cooldown and reset-token state partly in memory |
| Onboarding | OnboardingController → PersistenceService | User preference collection and workspace update | Postgres model + workspace abstraction; local JSON fallback remains |
| Dashboard | DashboardController → Markets/Scanner/Portfolio/Notifications/Calendar/Workers | Aggregation endpoint | Mixed source quality; some market/portfolio values are demo |
| Markets | MarketsController → MarketsService → ML bridge/historical/FND/catalogue | Broad read APIs | Catalogue/demo plus research bridge; no proof of licensed live feed |
| Watchlists | WatchlistsController → WatchlistsService → PersistenceService | User-scoped list and mutation paths | Workspace/persistence-backed |
| AI scanner | AiScannerController → AiScannerService → MPFM/feature/provider/catalogue | Scanner and opportunity surface | Shared singleton config; curated catalogue/demo data plus limited dynamic analysis |
| Trade planner | TradePlannerController → TradePlannerService → PersistenceService | Risk calculation and user plan lifecycle | User-scoped workspace-backed; no broker order side effect |
| Portfolio | PortfolioController → PortfolioService → PersistenceService/catalogue | Manual positions and views | User position inputs plus demo cash/orders/P&L |
| Notifications | NotificationsController → NotificationsService → PersistenceService/RealtimeGateway | User-scoped notifications, alert rules/preferences | Workspace-backed; socket isolation issue |
| Research | ResearchController → ResearchService → PersistenceService/ML bridge/historical | Strategy and backtest endpoints | Strategies persisted; product-layer backtest history in process memory |
| Journal | JournalController → JournalService → PersistenceService | CRUD/read and analytics | User-scoped workspace |
| Settings | SettingsController → SettingsService → PersistenceService/ML bridge | Preferences, broker metadata, sessions, export | User-scoped; broker toggle is not broker API integration |
| System | SystemController → ML bridge/PersistenceService | Health, liveness, readiness, about and FAQ | Public; readiness currently under-specified |
| Quant intelligence | QuantIntelligenceController → market/data/model/worker services | Security master, historical, MPFM, model, worker and metrics routes | Mixed in-memory/reference state; selected routes need stronger authorization |

---

## 5. Cross-cutting contract and correctness findings

### API-001 — No global runtime validation pipe

The bootstrap configures security middleware, body size limits, CORS, filters and Swagger, but no global NestJS ValidationPipe was found. The application uses explicit ZodValidationPipe only on selected endpoints.

**Action:** add shared runtime request contracts for all path/query/body inputs. Keep schemas in packages/contracts or a well-defined API contract package. Apply max lengths, numeric bounds, enum allowlists and unknown-field rejection.

### API-002 — Query coercion is not consistently guarded

Examples include screener numeric query parameters and scanner minScore. Direct Number conversion can produce NaN or values outside valid business ranges.

**Action:** parse query parameters using schemas with finite/integer/range/enum constraints, return consistent 400 errors and test boundaries.

### API-003 — Scanner configuration leaks mutable defaults across users

AiScannerService keeps one scannerConfig property and updateConfig overwrites it. The controller does not pass a current user identity.

**Action:** split operator defaults from per-user scanner preferences; persist the latter by authenticated user and tenant.

### API-004 — Operational actions need operator authorization

Worker run/status and system metrics currently require an authenticated user only, not a specific operations role.

**Action:** create server-side role/permission checks and record privileged action events. Keep admin endpoints separate from user product APIs.

### API-005 — Model promotion needs independent review authorization

A body boolean is not an approval mechanism. Model registry is in-memory and the controller has no reviewer role requirement.

**Action:** persist review records, bind to model checksum/version and evidence, require a reviewer permission and support atomic rollback.

### API-006 — Backtest API is not durable or equivalent to the Python research engine

ResearchService stores backtestHistory in a process-local Map and may seed an example result when history is empty. The product-layer simulator includes illustrative score/metric fields.

**Action:** create one versioned BacktestRun contract that references Python dataset/model/strategy/run artifacts. Persist run lifecycle and results. Never fabricate calibration metrics.

### API-007 — Broker settings are not broker integration

GET/PATCH settings/brokers only lists/toggles stored connection metadata. The inventory has no broker OAuth start/callback, token lifecycle, account fetch, positions/holdings sync, order/fill sync or reconciliation endpoints.

**Action:** add broker integration only through reviewed provider adapters, user consent, vault-backed credentials, account ownership checks and capability contracts. Do not introduce live order APIs under the current decision-support boundary.

### API-008 — Data permissions are preferences, not entitlement enforcement

The data-permissions settings route saves user preference state. It does not establish rights to display, cache, export, derive or train on a provider's data.

**Action:** create a provider-product entitlement service and enforce it across endpoints, widgets, caches, exports and agent tools.

### API-009 — Public health endpoints reveal internal detail and readiness is weak

System health exposes persistence mode and ML bridge status. Readiness returns ready without required dependency checks.

**Action:** split public liveness, internal readiness and privileged diagnostics. Readiness must reflect required dependencies and production persistence policy.

### API-010 — Worker implementation is not an all-user durable alert service

Worker scheduler runs in process, scans a small catalog slice and evaluates the seeded demo user’s alerts. The manual run endpoint is user-accessible.

**Action:** durable scheduler/queue, per-user evaluation, persistent idempotency, source entitlement, rate limits and operator-only manual execution.

### API-011 — Data source provenance needs to be field-level

A top-level ML_ENGINE label can be misread as proof that every market quote is live. For example, markets overview itself says quotes may be delayed/demo even when the ML bridge is connected.

**Action:** carry independent marketDataProvenance, researchEngineProvenance, accountDataProvenance, freshness, entitlement and source timestamps. Never conflate model service health with quote source.

---

## 6. Required canonical API contract standard

Every new or revised endpoint should have:

1. Stable versioned path and operation ID.
2. Explicit authentication and permission requirement.
3. Tenant/user resource scope derived from verified principal.
4. Runtime input schema for path, query and body.
5. Output schema with nullability and provenance fields.
6. Idempotency behavior for state-changing operations.
7. Error model and stable error codes.
8. Rate-limit and resource-cost classification.
9. Audit-event requirement for privileged or sensitive actions.
10. Source entitlement and data-retention policy where data is returned.
11. OpenAPI example and automated contract test.
12. Unit, authorization-negative and integration test references.

Suggested response metadata for market and research outputs:

- sourceId and sourceProduct;
- provenance enum;
- source timestamp;
- event/publication/ingestion/availability timestamps where relevant;
- delay/freshness state;
- entitlement scope;
- instrument identity/version;
- schema/model/dataset version for derived analysis;
- explicit DEMO/SIMULATED/UNAVAILABLE state.

Do not attach a generic top-level “live” status to a mixed response.

---

## 7. Recommended API work order

| Priority | Task | Depends on | Exit evidence |
|---|---|---|---|
| P0 | Fix WebSocket authentication and user room binding | Shared session contract | Cross-user socket tests pass |
| P0 | Fix OTP/login/demo routes and rate limits | Auth provider decision | Auth negative tests pass |
| P0 | Replace tick ingestion AuthGuard with provider machine auth | Provider adapter contract | Normal user cannot submit a tick |
| P0 | Add reviewer RBAC and persisted model approvals | Role schema and audit model | Non-reviewer promotion rejected |
| P0 | Restrict worker run to operations role | Operations RBAC | Normal user receives forbidden |
| P1 | Add runtime schemas to every body/query/path | Shared contract policy | 100-handler contract coverage report |
| P1 | Scope scanner config by user/tenant | Tenant/workspace persistence | Cross-user preference tests pass |
| P1 | Persist backtest run metadata and artifacts | Python bridge run contract | Run survives restart and replica change |
| P1 | Make production persistence fail closed | Deployment policy | DB outage causes not-ready |
| P1 | Separate public liveness from internal readiness | Health design | Dependency failure accurately reflected |
| P1 | Add field-level data provenance and entitlements | Provider contracts | No demo data mistaken for live data |
| P2 | Broker integration read-only contract | Broker API and data rights | Sandbox/account sync validated |
| P2 | Agent tool API authorization and evidence contracts | Agent threat model | Tool scopes and audit tests pass |

---

## 8. Source references

- [Auth controller](../../apps/api/src/modules/auth/auth.controller.ts)
- [Auth service](../../apps/api/src/modules/auth/auth.service.ts)
- [Onboarding controller](../../apps/api/src/modules/onboarding/onboarding.controller.ts)
- [Dashboard controller](../../apps/api/src/modules/dashboard/dashboard.controller.ts)
- [Markets controller](../../apps/api/src/modules/markets/markets.controller.ts)
- [Markets service](../../apps/api/src/modules/markets/markets.service.ts)
- [Watchlists controller](../../apps/api/src/modules/watchlists/watchlists.controller.ts)
- [AI scanner controller](../../apps/api/src/modules/ai-scanner/ai-scanner.controller.ts)
- [AI scanner service](../../apps/api/src/modules/ai-scanner/ai-scanner.service.ts)
- [Trade planner controller](../../apps/api/src/modules/trade-planner/trade-planner.controller.ts)
- [Portfolio controller](../../apps/api/src/modules/portfolio/portfolio.controller.ts)
- [Portfolio service](../../apps/api/src/modules/portfolio/portfolio.service.ts)
- [Notifications controller](../../apps/api/src/modules/notifications/notifications.controller.ts)
- [Research controller](../../apps/api/src/modules/research/research.controller.ts)
- [Research service](../../apps/api/src/modules/research/research.service.ts)
- [Journal controller](../../apps/api/src/modules/journal/journal.controller.ts)
- [Settings controller](../../apps/api/src/modules/settings/settings.controller.ts)
- [System controller](../../apps/api/src/modules/system/system.controller.ts)
- [Quant intelligence controller](../../apps/api/src/modules/quant-core/quant-intelligence.controller.ts)
- [Auth guard](../../apps/api/src/common/auth.guard.ts)
- [API bootstrap](../../apps/api/src/main.ts)
- [Prisma schema](../../apps/api/prisma/schema.prisma)
- [Security Threat Model](SECURITY_THREAT_MODEL.md)
- [Repository Baseline Audit](REPOSITORY_BASELINE_AUDIT.md)

---

**API audit conclusion:** The existing API is a useful early product surface with user-scoped workspace patterns and selected runtime schemas, but it is not yet a fully tenant-aware, provider-authenticated, entitlement-enforced or operations-governed API. Fix the P0 security boundaries first, then standardize runtime contracts and provenance before expanding broker and agent workflows.
