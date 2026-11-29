# Trader King — Target Modular Architecture

**Product:** Trader King — Powered by Personal Quant OS  
**Repository:** rudraksha127/Finance-Ai  
**Baseline:** 2026-11-29  
**Status:** Target architecture over the existing platform; proposed extensions are not represented as implemented.

---

## 1. Architecture decision summary

Evolve the current repository through a **domain-oriented modular monolith with explicit extension and integration boundaries**.

Preserve the accepted architecture in ADR-0031:

- Next.js App Router application in apps/web.
- NestJS application API in apps/api.
- Shared TypeScript/Zod contracts in packages/contracts.
- Python Finance-Ai research and inference engine remains a separate application.
- NestJS communicates with the Python engine through a typed HTTP bridge.
- PostgreSQL/Prisma is the target product persistence path, with the existing local JSON store retained for local development only.

Personal Quant OS is added as an intelligence, workflow and governance layer around existing domain capabilities. It must not become a second quant engine, duplicate model registry, parallel audit system or uncontrolled orchestration process.

## 2. System context

~~~mermaid
flowchart TB
    OWNER["Owner / User / Team"]
    WEB["Trader King Web<br/>Next.js"]
    API["Product Domain API<br/>NestJS Modular Monolith"]
    CONTRACTS["Shared Product Contracts<br/>TypeScript + Zod"]
    PQOS["Personal Quant OS Extension<br/>CEO · Agents · Memory · Workflows"]
    CONTROL["Independent Control Plane<br/>Identity · Policy · Risk · Approval · Audit"]
    PY["Finance-Ai Research Engine<br/>Python + FastAPI"]
    PG["PostgreSQL Product State"]
    ARTIFACTS["Research Artifacts<br/>CSV · Parquet · JSONL"]
    PROVIDERS["External Provider Adapters<br/>Brokers · Market Data · News · Fundamentals"]
    STREAM["Optional Event / Stream Infrastructure"]

    OWNER <--> WEB
    WEB <--> API
    WEB --> CONTRACTS
    API --> CONTRACTS
    API <--> PQOS
    API <--> CONTROL
    API <--> PY
    API <--> PG
    PY <--> ARTIFACTS
    API <--> PROVIDERS
    API <--> STREAM
    PQOS --> CONTROL
    PQOS --> PY
~~~

The diagram is logical, not a deployment diagram. It does not require every box to be a separate deployable service.

## 3. Architecture layers

| Layer | Responsibility | Main implementation |
|---|---|---|
| Experience | Pages, workspaces, charts, tables and multimodal interaction | Next.js |
| Product application | Use cases, API orchestration and domain workflows | NestJS |
| Intelligence extension | CEO, specialist roles, research memory and bounded task planning | New NestJS/Python extension modules |
| Domain core | Markets, instruments, brokerage, quant, strategies, portfolio and risk | Existing modules extended incrementally |
| Integration | Provider-specific protocols, capability detection and entitlements | Adapters and ports |
| Research engine | Point-in-time data, features, models, evaluation and research inference | Existing Python application |
| Persistence | Product records, user state, research artifacts and analytics | PostgreSQL + existing Python artifacts; optional analytical stores |
| Control plane | Identity, permissions, policy, risk, approval, audit and kill switch | Deterministic services |
| Operations | Logs, metrics, traces, deployment, backup and recovery | Existing operations foundations + production tooling |

### Dependency direction

- The UI depends on product API contracts, not Python internals or broker SDKs.
- NestJS application services depend on domain interfaces, not concrete vendor SDKs.
- Provider adapters implement ports declared by the relevant domain.
- Python research contracts are exposed through a versioned API boundary; TypeScript types are not imported directly into Python.
- Agent framework types must not leak into domain contracts.
- The control plane can reject an action regardless of what an LLM agent recommends.

## 4. Existing code ownership and extension map

The following is the target mapping to be verified against the complete route, controller and dependency inventory before structural file moves.

| Existing repository area | Retained responsibility | Extension direction |
|---|---|---|
| apps/web | Current Next.js product application | Executive workspaces, configurable layouts and multimodal surfaces |
| apps/api/src/modules/auth | Authentication and sessions | Stronger MFA, tenant-aware authorisation and secret-safe flows |
| apps/api/src/modules/markets | Product market overview | Replace demo/catalog paths with entitlement-aware source services |
| apps/api/src/modules/market-data | Provider abstraction and tick validation | Provider registry, durable ingestion and capability/entitlement metadata |
| apps/api/src/modules/security-master | Instrument identity | Corporate/contract master reconciliation and versioned identifiers |
| apps/api/src/modules/quantitative | Technical and financial feature calculations | Stable domain contracts and research-engine alignment |
| apps/api/src/modules/intelligence | MPFM and decision logic | Evidence-aware model orchestration and calibrated model outputs |
| apps/api/src/modules/ai-scanner | Opportunity scanning | Workflow scheduling, provenance and risk-context integration |
| apps/api/src/modules/trade-planner | Risk sizing and trade planning | Central risk-policy integration; do not duplicate financial math |
| apps/api/src/modules/portfolio | Product portfolio views | Broker-source reconciliation and authoritative portfolio state |
| apps/api/src/modules/research | Research/product integration | Experiment, model, dataset and strategy views from Python engine |
| apps/api/src/modules/persistence | Existing persistence gateway | Repository interfaces and production-grade migrations |
| apps/api/src/modules/system | System status | Unified product and dependency health without duplicating Python operations |
| src/data, cleaning, features, labels, dataset | Authoritative Python research data pipeline | Preserve; add source adapters behind existing contracts |
| src/model, temporal, ensemble, registry | Research model lifecycle | Preserve version and promotion invariants |
| src/backtest | Existing research simulator | Extend only after explicit simulation contracts and acceptance tests |
| src/drift, retraining, operations | Data/model monitoring and gated operations | Reuse as authoritative research operations records |
| src/multimodal | Point-in-time external-data contracts | Add licensed sources only after rights and temporal checks |
| dashboard | Original research dashboard | Retain during Next.js migration; do not delete until parity and tests are verified |

Do not move or rename existing modules merely to match the proposed folder map. First establish imports, dependency edges, tests and ownership; then refactor incrementally.

## 5. Recommended NestJS domain boundaries

Keep a modular monolith. Modules should communicate through application services, explicit interfaces or domain events. Avoid arbitrary direct access to another module's persistence internals.

### Core and cross-cutting

- Identity and access.
- Tenant/workspace context.
- Shared configuration and feature flags.
- Contract validation and API versioning.
- Domain event contracts.
- Correlation IDs, audit and observability.

### Market and data

- Instrument/security master.
- Exchange calendar and trading sessions.
- Market-data ingestion.
- Historical-data access.
- Data-quality and provenance.
- News, fundamentals and corporate events.
- Data entitlements and provider capability registry.

### Financial product domains

- Broker account connections.
- Brokerage account state.
- Order management.
- Execution gateway (future, separately gated).
- Portfolio and holdings.
- Risk and capital allocation.
- Trade planner and journal.
- Financial operations and transaction costs.

### Quant and research domains

- Quant intelligence / MPFM.
- Research jobs and experiment metadata.
- Model registry integration.
- Strategy registry and lifecycle.
- Backtest job orchestration.
- Drift and candidate evaluation.
- Attribution and performance reports.

### Personal Quant OS domains

- Executive council and role registry.
- Agent control plane.
- Agent tools and permissions.
- Agent memory and evidence.
- Workflow orchestration.
- Clarification requests.
- Human approvals.
- Agent evaluation and budgets.

### Governance and operations

- Policy enforcement.
- Compliance records.
- Security events and secrets access.
- Audit.
- Incident management.
- DataOps and system health.

The exact module count is not a design objective. A module should exist when it owns a cohesive business capability and has a clear contract.

## 6. Ports, adapters and provider extensibility

External providers must sit behind stable domain ports. Domain logic must not import provider-specific SDKs.

### Example ports

| Port | Contract responsibility |
|---|---|
| MarketDataPort | Subscribe/read permitted live market events |
| HistoricalDataPort | Retrieve versioned historical observations |
| BrokerAccountPort | Read user-authorised account, funds, holdings and positions |
| BrokerOrderPort | Future order operations, only where enabled and permitted |
| InstrumentMasterPort | Resolve provider/exchange instrument identities |
| FundamentalsPort | Read point-in-time company and corporate data |
| NewsEventsPort | Read licensed news, filings and event records |
| MacroDataPort | Read economic and cross-market series |
| QuantResearchPort | Submit and inspect research jobs and artifacts |
| ModelGatewayPort | Route bounded LLM/reasoning requests |
| NotificationPort | Deliver authorised notifications |
| SecretStorePort | Retrieve scoped secrets without exposing them to application/UI logs |

### Provider capability record

Each provider adapter must publish a capability record including:

- Provider and adapter version.
- Supported exchanges, segments and instrument types.
- Data products and granularities.
- Live, delayed and historical availability.
- Depth/quote/tick capabilities.
- Authentication and token lifecycle.
- Connection, subscription and request limits.
- Order types and account functions, when applicable.
- Entitlement types and permitted use cases.
- Retention, display, non-display and redistribution constraints.
- Health, freshness and failure state.
- Last verified documentation date.

A capability being documented by a provider does not mean it is enabled for every user/account or licensed for every product use.

## 7. Two distinct integration planes

### A. Broker/account plane

Responsible for user-specific account connectivity:

- OAuth/login and token lifecycle.
- Account identity and permissions.
- Funds, margins and charges.
- Holdings and positions.
- Order, trade and broker event state.
- User account reconciliation.
- Broker-specific order permissions and limits.

Broker account connectivity does not grant broad exchange data rights. A connected account must never be treated as a shared market-data subscription for all users of a multi-tenant platform.

### B. Market-data plane

Responsible for market-wide or research data where permitted:

- Historical OHLCV and corporate actions.
- Live quotes, trades and depth.
- Indices, sectors and benchmarks.
- Futures, options, OI, IV and Greeks.
- Fundamentals and corporate filings.
- News and event data.
- Macro and cross-asset context.

This plane needs its own provider contracts, entitlements, source lineage and retention controls.

## 8. Python research-engine boundary

The Python research engine remains independently runnable and authoritative for its current research functions.

NestJS should integrate through a typed, versioned API adapter. The existing MlBridgeService is the starting point, not the final contract.

Target boundary requirements:

- Explicit API version and schema.
- Request/response IDs and correlation IDs.
- Instrument/exchange identity.
- Dataset, feature, label, model and strategy version identifiers.
- Source provenance and timestamps.
- Idempotency for job submission.
- Bounded timeouts and retry behavior.
- Structured errors and health/readiness endpoints.
- No filesystem path access from the product API.
- No LLM framework or TypeScript class leaking into Python domain contracts.

For long-running research jobs, prefer job submission plus status/result retrieval over synchronous HTTP calls that wait for model training or large backtests.

## 9. Data architecture and storage responsibilities

| Store | Target responsibility | Adoption rule |
|---|---|---|
| PostgreSQL | Users, tenants, sessions, accounts metadata, workspaces, approvals, workflow references, audit metadata | Primary transactional store |
| Existing CSV/Parquet/JSONL artifacts | Python research datasets, models, runs and reproducible artifacts | Preserve current contracts |
| Object storage | Future durable raw/history/model/report artifacts | Introduce with lifecycle and entitlement policies |
| Redis | Cache, ephemeral coordination and rate-limit state | Add when measured need exists |
| ClickHouse | High-volume time-series analytics and market-event query workloads | Add only after data volume/query profile justifies it |
| Event stream | Durable/ordered high-throughput event distribution | Kafka/Redpanda optional; do not require for first modular-monolith release |
| Temporal persistence | Durable workflow state/history | Introduce with workflow runtime, not as a general product database |

Do not create duplicate model registries, duplicate audit ledgers or duplicate operational health systems. Reuse the existing Python model registry and operations engine for their responsibilities, and link their artifact/run IDs from product records.

The current local JSON persistence mode is a development aid. It is not an acceptable production multi-user transactional datastore.

## 10. Processing paths

### Fast quantitative path

~~~text
Provider event
  -> adapter decode
  -> identity and entitlement check
  -> timestamp / sequence validation
  -> canonical event
  -> quality and freshness gate
  -> feature/signal calculation
  -> deterministic risk evaluation
  -> decision-support state
  -> UI / notification / audit
~~~

This path must not wait for an LLM response for each market event. Backpressure, source gaps and stale data must be explicit.

### Asynchronous AI and research path

~~~text
Schedule / user request / market event
  -> workflow created
  -> CEO planning and task classification
  -> bounded specialist tasks
  -> approved tools and data access
  -> evidence and structured results
  -> independent validation / risk review
  -> clarification or approval if required
  -> persisted report / research artifact
  -> user notification
~~~

LLM calls, source retrieval, database access and code execution belong in controlled activities/workers, not in deterministic workflow definitions that must be replayable.

## 11. Personal Quant OS control plane

The agent system is not a free-form group chat.

### Required components

- Agent role registry and version.
- User/tenant and task context.
- Tool catalogue and permission policy.
- Scoped secret references.
- Workflow/task state.
- Budget, deadline and maximum-iteration enforcement.
- Evidence references and provenance.
- Human clarification/approval state.
- Evaluation results and audit trail.
- Cancellation and emergency stop.

### Agent operating contract

Each agent task must specify:

- Task owner and requesting user.
- Permitted role and tools.
- Allowed data scopes.
- Expected structured output schema.
- Evidence requirement.
- Budget and deadline.
- Success and stop conditions.
- Human approval conditions.
- Audit references.

CEO can coordinate work but cannot bypass the independent policy, risk, compliance or security services.

## 12. Risk and execution control plane

No model or agent calls a broker order API directly.

A future order path must be:

~~~text
Strategy / model candidate
  -> structured trade intent
  -> market-data freshness and entitlement checks
  -> instrument and broker capability validation
  -> portfolio and exposure calculation
  -> deterministic pre-trade risk
  -> policy and user-authorisation gate
  -> approval if required
  -> broker-specific execution adapter
  -> broker acknowledgement / order state machine
  -> fill and position reconciliation
  -> audit and attribution
~~~

Requirements:

- Risk veto is independent of CEO/agents.
- Orders have idempotency keys and explicit state transitions.
- An uncertain broker response must be reconciled before retry.
- Kill switch must stop new order intents and follow a tested policy for outstanding orders.
- All decisions and order events are auditable.
- Live execution remains out of scope until a separate ADR, regulatory review, broker approval and operational acceptance are complete.

## 13. Reliability, security and observability

### Reliability
- Timeouts and bounded retries.
- Circuit breakers where appropriate.
- Idempotent consumers and job handlers.
- Dead-letter or operator-review handling for unrecoverable events.
- Graceful shutdown and worker recovery.
- Explicit degraded and unavailable states.

### Security
- MFA-capable identity.
- Least-privilege service and agent identities.
- Encrypted credentials and token vault.
- Tenant-aware access checks at server boundaries.
- Secure secret rotation and revocation.
- Audit of sensitive reads and all financial state changes.
- Prompt-injection and tool-output isolation.
- No secrets or raw broker credentials in LLM context.

### Observability
- Structured logs and correlation IDs.
- Metrics for provider latency, feed freshness, event lag, workflow age and failures.
- Model and dataset status.
- Agent tool calls, cost, budget and failure metrics.
- Broker sync, order and reconciliation status.
- Backup, restore and incident dashboards.

Existing Python operations monitoring should be reused for Python research subsystems. A product-level view may aggregate health, but must not create a competing source of truth.

## 14. Contract, schema and evolution rules

- Every cross-module contract has an owner and version.
- Breaking changes require explicit version migration or coordinated release.
- Database changes use reviewed migrations.
- Events are versioned and consumers tolerate compatible evolution.
- External payloads are validated at adapter boundaries.
- Monetary values use explicit currency and precision semantics; never rely on binary floating point for persisted accounting values.
- Timestamps carry timezone/UTC semantics and source provenance.
- Instrument identity must include exchange/segment/provider identifier, not symbol alone.
- Provider-specific types stay inside adapters.
- Test backward compatibility for persisted and replayed events.

## 15. Deployment evolution

Start with a small number of deployable units:

1. Next.js application.
2. NestJS modular API.
3. Python research API/workers.
4. PostgreSQL.
5. Optional object storage and cache based on needs.

Add Temporal workers and streaming infrastructure when corresponding durable workflow or throughput requirements are ready. Kubernetes is not a day-one requirement; containerise services first and select orchestration from measured operational needs.

Separate development, test, staging and production configuration. Production secrets, licensed data access and broker credentials must never be shared with development or test environments.

## 16. Architecture acceptance criteria

Architecture work is accepted only when:

- Existing Python and product workflows still pass regression tests.
- Dependency direction is documented and enforceable.
- Provider adapters can be tested using contract fixtures.
- No business logic imports broker SDKs directly.
- Python integration uses versioned contracts and structured failures.
- Demo data is visibly labelled and cannot be mistaken for real feed.
- Tenant and account scope are enforced server-side.
- AI agents cannot bypass permissions, risk or approvals.
- Data lineage and availability timestamps survive the integration path.
- Migrations, restore and rollback procedures are tested.
- Failure injection covers provider outages, stale feeds, workflow retries and uncertain broker states.

## 17. Related documents

- [ADR-0031 — accepted platform stack](../adr/ADR-0031-trader-king-platform-stack.md)
- [Master Product Charter](MASTER_PRODUCT_CHARTER.md)
- [Research & Regulatory Baseline](RESEARCH_AND_REGULATORY_BASELINE.md)
- [MPFM Autonomous Multi-Agent Blueprint](../research/MPFM_AUTONOMOUS_MULTI_AGENT_EXECUTION_BLUEPRINT.md)
- [Market Data & Broker Integration Research](../research/MARKET_DATA_AND_BROKER_INTEGRATION.md)
- [MPFM Development Backlog](../research/DEVELOPMENT_BACKLOG.md)

---

**Architecture rule:** Extend the existing system through stable contracts and explicit ownership. Refactor only when dependency evidence, tests and a reviewed ADR justify the change.
