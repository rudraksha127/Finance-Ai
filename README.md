# Trader King
### AI-Powered Financial Intelligence & Quantitative Operating Platform

**Trader King** is the product direction for this repository. It brings together financial market intelligence, quantitative research, model evaluation, trading decision support, portfolio and risk workflows, and a planned autonomous AI operating layer.

The project evolves the existing **Finance-Ai** research codebase rather than replacing it. The Python research engine remains the source of truth for its reproducible data, feature, dataset, model and backtesting workflows. The Next.js and NestJS application provides the product experience and domain workflows. **Personal Quant OS** is the planned intelligence and orchestration layer that extends Trader King with executive AI roles, specialist agents, durable workflows, memory, approvals and governance.

> **Product identity:** Trader King — powered by Personal Quant OS  
> **Repository:** rudraksha127/Finance-Ai  
> **Current development posture:** research and decision-support first; broker order execution and the full autonomous-agent runtime are not yet implemented.

---

## Contents

- [Vision](#vision)
- [Product principles](#product-principles)
- [Capability map](#capability-map)
- [Implementation status](#implementation-status)
- [Architecture](#architecture)
- [AI organization: Personal Quant OS](#ai-organization-personal-quant-os)
- [Market data and broker integrations](#market-data-and-broker-integrations)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Running the Python research engine](#running-the-python-research-engine)
- [Quality and testing](#quality-and-testing)
- [Security, risk and data rights](#security-risk-and-data-rights)
- [Development roadmap](#development-roadmap)
- [Documentation map](#documentation-map)
- [Contributing](#contributing)
- [License](#license)

---

## Vision

Build a modular financial operating platform that connects the complete research-to-decision lifecycle:

1. **Observe** — collect and normalize market, instrument, historical, fundamental, event and macro data from permitted sources.
2. **Understand** — evaluate market regimes, price behaviour, liquidity, derivatives, company fundamentals and relevant events.
3. **Research** — develop hypotheses, engineer causal features, train models and compare strategies reproducibly.
4. **Validate** — use chronological and walk-forward evaluation, realistic costs, stress scenarios and independent review.
5. **Decide** — produce explainable TRADE / WAIT / NO_TRADE decision-support outputs with explicit invalidation and risk context.
6. **Control** — manage portfolio exposure, user permissions, approvals, audit records and operational health.
7. **Learn** — monitor model and data drift, preserve experiment history, evaluate candidates and improve only when evidence supports a change.

The objective is not to promise profitable predictions. The objective is to make financial research, decisions and operations more reproducible, explainable, measurable and controlled.

## Product principles

- **Preserve before extending:** existing verified Finance-Ai research workflows must not be rewritten merely to fit the product layer.
- **Modular by responsibility:** new features should be added behind domain contracts and adapters, not coupled directly to unrelated modules.
- **Research before execution:** historical research, simulation, paper trading and controlled decision support precede any future live execution capability.
- **No-trade is valid:** weak evidence, conflicting signals, stale data, high costs or breached risk limits must be able to suppress a trade.
- **Point-in-time correctness:** model inputs may use only information that was actually available at the decision timestamp.
- **Evidence over confidence language:** predictions, probabilities, estimates and historical simulations must never be presented as guarantees.
- **Deterministic control:** AI agents may research, plan and explain; deterministic services own permissions, risk limits, workflow state and any future execution authorization.
- **Explicit provenance:** users must be able to distinguish research-engine output, provider data, delayed data, demo data and unavailable data.
- **Replaceable integrations:** broker, data and model providers must be swappable through stable interfaces and capability checks.
- **Tenant isolation by design:** any future multi-user expansion must isolate accounts, credentials, portfolios, research memory and permissions.

## Capability map

The combined product is organized into the following capability domains.

| Domain | Scope |
|---|---|
| Executive command center | Financial overview, system status, executive briefing and decision queue |
| Market intelligence | Indices, instruments, watchlists, market breadth, charts, events and macro context |
| Data intelligence | Source adapters, normalization, quality checks, lineage, timestamps and entitlement controls |
| Quantitative research | Feature engineering, labels, datasets, statistical and ML experiments, model evaluation |
| Strategy engineering | Strategy definitions, backtests, walk-forward evaluation, cost scenarios and lifecycle |
| AI opportunity analysis | Multi-model / multi-philosophy analysis and explainable TRADE / WAIT / NO_TRADE states |
| Portfolio and risk | Holdings, positions, allocation, exposure, sizing, drawdown and risk events |
| Brokerage operations | Broker account connectivity, read-only synchronization, order and fill visibility where permitted |
| Financial operations | P&L, transaction costs, charges, reconciliation and reporting |
| AI organization | CEO, executive role identities, specialist agents, research memory and workflow coordination |
| Governance and security | Approval workflows, policy enforcement, compliance records, credentials and audit |
| Infrastructure and DataOps | Pipeline health, model/data drift, job status, logs, metrics, backups and incident handling |
| Personalized workspaces | Configurable dashboards, widgets, saved layouts, themes and density preferences |
| Multimodal assistant | Planned chat, voice, visual command center, notifications and proactive recommendations |

### Product experience

The target application is a unified workspace, not a collection of unrelated dashboards:

- **Executive Command Center + Trading Terminal** as the primary hybrid workspace.
- Independent dark, light and custom workspace themes.
- Adaptive information density: compact trading tables and spacious executive views.
- Drag-and-drop widgets, resizable panels and multiple saved workspaces.
- Multimodal CEO interaction through chat, voice, visual context and proactive notifications.
- Clarification requests for missing or conflicting requirements; separate approval requests for consequential actions.

These are product design requirements. Their presence in the target specification does not mean every interaction is already implemented.

## Implementation status

This repository contains multiple generations of the product: the original Python research platform, a retained React/Vite research dashboard, and a newer Next.js + NestJS product application. Implementation status differs by subsystem. The table below deliberately separates code that exists from intended extensions.

| Area | Present in repository | Status / limitation |
|---|---|---|
| Python research pipeline | Ingestion, cleaning, feature and label generation, dataset building, training, evaluation and backtesting | Implemented research workflow; see the QA report and implementation notes |
| Model research | Logistic regression, random forest, temporal LSTM, ensemble/calibration work and model registry | Implemented research components; candidate models are not automatically promoted |
| Data/model operations | Incremental pipeline, drift monitoring, retraining gates, registry and operational health | Implemented in the Python research engine |
| Point-in-time multimodal data | Event/publication/ingestion/availability-time contracts and deterministic fixture integration | Implemented framework; licensed production fundamentals/news source is not yet approved |
| Research inference API | FastAPI endpoints for prediction, readiness, model information and read-only research views | Research mode only; no live order execution |
| Next.js product app | App Router routes for dashboard, markets, charts, AI scanner/opportunities, planner, portfolio, research, journal, notifications and settings | Substantial application surface exists and is being evolved |
| NestJS product API | Authentication, onboarding, market, watchlist, AI scanner, planner, portfolio, research, notifications, settings, system and real-time modules | Product APIs exist; some response paths still use catalog/demo data |
| Shared contracts | packages/contracts with TypeScript contracts and Zod validation | Existing shared-contract package |
| Persistence | Prisma/PostgreSQL schema plus local JSON development-store fallback | PostgreSQL mode requires a configured database and migrations |
| Market data in product API | Finance-Ai bridge adapter and labelled demo-reference adapter | Not a licensed exchange-wide real-time feed |
| Broker connectivity | Broker connection/settings surface with read-only mode | No production order-routing integration is claimed |
| Autonomous AI organization | Proposed 10 executive roles and 18 specialist role identities | Persistent multi-agent runtime, agent permissions and control tower are planned, not claimed as implemented |
| Durable agent workflows | Temporal-based orchestration is proposed in the research blueprint | Not yet evidenced as an integrated production runtime |
| Live execution | Future controlled broker-execution capability | Disabled / not implemented in the current product architecture |
| Multi-user commercial platform | User accounts and product foundations exist | Full tenant isolation, enterprise controls and SaaS operations require further implementation and validation |

### Important data and research limitations

- The original Python Yahoo Finance adapter documents daily, weekly and monthly OHLCV intervals only. Yahoo Finance is an unofficial endpoint; its availability and response format can change.
- The Python research MVP was validated in a historical AAPL daily workflow. That verification is not proof of profitability, generalization to other instruments, or production readiness for live markets.
- The existing Next.js/NestJS product includes demo/reference catalogue paths. Values from those paths must remain visibly labelled as demo or simulated.
- A broker API documented by a provider is not the same as an implemented adapter, an active user connection, or permission to redistribute its data.
- No exchange-wide licensed real-time feed or production order-execution capability is claimed by this README.

For the most recent detailed status, consult [CURRENT_STATE.md](docs/CURRENT_STATE.md), [ADR-0031](docs/adr/ADR-0031-trader-king-platform-stack.md), and the [market-data and broker integration research](docs/research/MARKET_DATA_AND_BROKER_INTEGRATION.md).

## Architecture

### Existing platform architecture

The accepted product architecture is a monorepo with three principal application boundaries:

- **apps/web** — Next.js App Router frontend.
- **apps/api** — NestJS domain API, authentication, product workflows and WebSocket gateway.
- **packages/contracts** — shared TypeScript contracts and Zod schemas.

The Python Finance-Ai engine remains a separate research and inference application. NestJS integrates with it through the typed **MlBridgeService** HTTP boundary configured by **ML_ENGINE_URL**. This preserves the Python research pipeline and keeps framework-specific types out of the product API.

~~~mermaid
flowchart TB
    U["Trader King Web App<br/>Next.js · React · TypeScript"]
    API["Product API<br/>NestJS · REST · WebSocket"]
    C["Shared Contracts<br/>TypeScript · Zod"]
    PY["Finance-Ai Research Engine<br/>Python · FastAPI"]
    DB["Product Persistence<br/>Prisma · PostgreSQL / Local Dev Store"]
    FS["Research Artifacts<br/>CSV · Parquet · JSON / JSONL"]
    EXT["External Providers<br/>Brokers · Market Data · News · Fundamentals"]

    U <--> API
    U --> C
    API --> C
    API <--> PY
    API <--> DB
    PY <--> FS
    API <--> EXT
~~~

### Modification and extension architecture

The long-term design is a **modular extension layer over the existing platform**, not a wholesale rewrite.

1. Keep existing quant, research, backtesting, model-registry and data-quality engines authoritative for their current responsibilities.
2. Add new capabilities through domain modules and stable input/output contracts.
3. Isolate third-party systems behind adapters and capability registries.
4. Use domain events for cross-module notifications; avoid direct imports between unrelated feature modules.
5. Keep orchestration, permissions, retries, budgets and approvals deterministic.
6. Treat LLM/agent frameworks as replaceable adapters; do not expose their internal types in core domain contracts.
7. Introduce new infrastructure only when measured requirements justify it.
8. Version contracts and database migrations; retain regression tests for existing behavior.

### Proposed extension layers

| Layer | Responsibility | Examples |
|---|---|---|
| Product experience | Web screens, dashboard layouts and user interactions | Executive HQ, Trading Terminal, Research Studio |
| Intelligence and orchestration | CEO planning, specialist work, memory and approvals | Agent control plane, workflow runtime |
| Domain modules | Financial and product business logic | Markets, portfolio, risk, brokerage, research |
| Integration adapters | Provider-specific communication and capability translation | Broker, exchange, news, model and fundamentals adapters |
| Data and infrastructure | Persistence, streaming, artifact storage and operations | PostgreSQL, Python artifacts, cache, observability |
| Cross-cutting control plane | Security and deterministic safeguards | Identity, authorization, risk policies, audit, feature flags |

### Target domain boundaries

New code should be grouped by business capability. The exact mapping must be validated against the existing modules before moving files.

- **Identity and workspace:** users, sessions, preferences, tenant boundaries and saved layouts.
- **Executive and agent control:** CEO desk, executive identities, specialist roles, agent tasks, evidence, memory and budgets.
- **Workflow and approvals:** durable tasks, schedules, retries, human clarification and authorization.
- **Market and data intelligence:** instruments, exchange calendars, source adapters, data normalization, quality and entitlements.
- **Brokerage and order management:** broker accounts, capabilities, order state and reconciliation; execution remains gated.
- **Quant and research:** features, datasets, models, experiments, forecasts and research artifacts.
- **Strategy and backtesting:** strategy definitions, simulation, costs, validation and lifecycle.
- **Portfolio and risk:** holdings, exposure, position sizing, risk limits, stress tests and independent vetoes.
- **Governance and operations:** compliance, security, audit, observability, backup and incident response.

### Fast and asynchronous processing paths

The target architecture separates two workloads:

- **Quantitative path:** market event → normalization and quality checks → deterministic features/signals → risk evaluation → decision-support output. This path must not depend on an LLM response for every market tick.
- **AI/research path:** scheduled or event-triggered task → CEO planning → bounded specialist work → evidence collection → review/approval → persisted result.

## AI organization: Personal Quant OS

Personal Quant OS is the planned intelligence and operating layer inside Trader King. It is not intended to become a separate, disconnected application.

### Executive role identities

| Role | Responsibility |
|---|---|
| CEO | Master orchestration, planning, delegation and reporting |
| CIO | Investment research and portfolio mandate |
| CTO | Technology, architecture and engineering |
| CRO | Independent risk control and veto |
| COO | Operational coordination |
| CMO | Chief Market Officer — market intelligence |
| CFO | Capital accounting, costs and charges |
| CDO | Data quality, lineage and governance |
| CAIO | AI/model lifecycle and evaluation |
| CCO | Compliance and regulatory controls |

### Specialist role identities

1. Data Intelligence & Stewardship
2. Market Regime & Macro Intelligence
3. News, Events & Fundamental Intelligence
4. Market Microstructure & Liquidity
5. Quant Research & Alpha Discovery
6. Hypothesis & Experiment Design
7. Forecasting & Model Selection
8. Strategy Engineering & Sandbox
9. Research Memory & Knowledge Intelligence
10. Independent Validation
11. Model Risk & Governance
12. Adversarial Strategy Red Team
13. Compliance & Market Integrity
14. Portfolio Construction & Capital Allocation
15. Execution Intelligence & Transaction Costs
16. Trade Attribution & Strategy Lifecycle
17. Cybersecurity & AI Agent Safety
18. SRE, Infrastructure & Incident Response

These are **role identities**, not a requirement to keep 28 independent LLM processes running continuously. Agent activation should be event-driven and bounded by task scope, permissions, budget, deadlines and explicit stop conditions.

### Planned agent control plane

- Persistent agent and task identities.
- Role-specific tool permissions and scoped credentials.
- Durable workflow execution, retries, cancellation and recovery.
- Structured inputs and outputs with evidence references.
- User-specific research memory with access and retention policies.
- Human-in-the-loop clarification and approval checkpoints.
- Model/provider routing behind a replaceable gateway.
- Evaluation, traceability, token/cost budgets and audit history.
- Sandboxed execution for any future code or research worker.

The research blueprint proposes Temporal for durable workflows and a Python agent-framework adapter for bounded reasoning/collaboration. These remain architectural proposals until implemented and tested. See [MPFM Autonomous Multi-Agent Execution Blueprint](docs/research/MPFM_AUTONOMOUS_MULTI_AGENT_EXECUTION_BLUEPRINT.md).

## Market data and broker integrations

### Target source categories

| Category | Intended use |
|---|---|
| Broker APIs | User-authorized account, portfolio, order and permitted market-data access |
| Licensed exchange feeds | Exchange market data, depth and broader research where contracted |
| Historical data providers | Reproducible historical research and backtesting |
| Fundamentals and corporate data | Point-in-time company financials, filings and corporate events |
| Financial news | Licensed headlines, announcements and event intelligence |
| Macro sources | RBI, MoSPI and global macroeconomic series |
| Commodity data | MCX market data and relevant reference series |
| Global market sources | International indices, FX, rates, energy and metals where licensed |

### Broker integration candidates

Initial priorities are **Zerodha/Kite, Upstox, Angel One/SmartAPI and Groww**, with Dhan and FYERS among the additional candidates. Further providers can be evaluated through the same adapter contract.

These are integration targets, not a claim that all adapters are implemented or all account permissions are available. Each broker must be assessed independently for authentication, token lifecycle, supported segments, market-data capability, rate/connection limits, order types, account permissions and regulatory requirements.

### Two separate integration planes

**Broker/account plane**
- Account identity and authorization.
- Funds, margins, holdings and positions.
- User-scoped order and fill visibility.
- Order lifecycle only where the specific broker integration and permissions support it.
- Reconciliation of broker state with internal records.

**Market-data plane**
- Historical bars and corporate actions.
- Live quotes, trades and depth where licensed.
- Indices, sectors and benchmarks.
- Derivatives, options and open-interest data where available.
- Fundamentals, filings, news, macro and event records.

A broker connection does not automatically grant market-wide data rights. Unified portfolio visibility does not make funds or margins transferable between brokers.

### Data entitlement register

Before enabling a provider, record:

- Provider, product, exchange, segment and data fields.
- Personal, internal research, commercial display, non-display and redistribution rights.
- Model-training and derived-data permissions.
- Historical retention and user/device limits.
- Rate limits, latency and availability commitments.
- Contract evidence, fees, renewal dates and restrictions.

Do not scrape around provider restrictions or treat a broker's user token as a substitute for an exchange/data-vendor licence.

## Technology stack

The following reflects the current repository plus explicitly identified target extensions.

| Layer | Technology | Status |
|---|---|---|
| Web application | Next.js App Router, React 19, TypeScript | Present |
| UI and styling | Tailwind CSS, Radix UI, Framer Motion, Lucide React | Present |
| Shared contracts | TypeScript and Zod | Present |
| Product API | NestJS 11 | Present |
| ORM and relational model | Prisma and PostgreSQL schema | Present; PostgreSQL runtime requires configuration |
| Local development persistence | Local JSON store fallback | Present |
| Research API | Python FastAPI | Present; research mode |
| Quant/data processing | Python, pandas, NumPy, PyArrow | Present |
| ML research | scikit-learn, XGBoost, LightGBM, PyTorch temporal model | Present in research dependencies |
| Charts | ECharts; existing chart components | Present |
| Client/server data | TanStack Query, Zustand, WebSocket client | Present |
| Research artifacts | CSV, Parquet, JSON and JSONL | Present |
| Analytics store | ClickHouse | Target extension; not assumed deployed |
| Cache/coordination | Redis | Target extension; not assumed deployed |
| Durable workflows | Temporal | Proposed extension |
| Event streaming | Kafka / Redpanda | Optional target extension, subject to measured need |
| Model experiment tracking | MLflow | Candidate extension; not assumed integrated |
| Observability | Prometheus, Grafana, OpenTelemetry | Target platform direction; distinguish from existing Python operations engine |
| High-performance components | Rust where justified by profiling | Optional future extension |

## Repository structure

~~~
Finance-Ai/
├── apps/
│   ├── web/                  # Next.js Trader King application
│   └── api/                  # NestJS product API and Prisma schema
├── packages/
│   └── contracts/            # Shared TypeScript / Zod contracts
├── src/                      # Python research and inference engine
│   ├── api/
│   ├── backtest/
│   ├── cleaning/
│   ├── data/
│   ├── dataset/
│   ├── drift/
│   ├── ensemble/
│   ├── features/
│   ├── labels/
│   ├── model/
│   ├── multimodal/
│   ├── operations/
│   ├── pipeline/
│   ├── registry/
│   ├── retraining/
│   └── temporal/
├── dashboard/                # Retained React/Vite research dashboard
├── config/                   # Python YAML configuration
├── data/                     # Local research data (not source-controlled outputs)
├── docs/
│   ├── adr/
│   └── research/
├── scripts/                  # Python pipeline, model and operations CLIs
├── tests/                    # Python test suite
├── backtests/                # Local backtest artifacts
├── reports/                  # Local generated reports
├── requirements.txt
├── package.json              # npm workspaces and root scripts
└── README.md
~~~

The structure above is a high-level map. Some directories contain additional modules, tests and implementation documents. Do not commit credentials, private datasets, generated model weights or local account data.

## Getting started

### Prerequisites

- Git
- Node.js 20 or newer
- npm (the repository uses npm workspaces)
- Python 3.10 or newer for the research engine
- PostgreSQL only if using the PostgreSQL persistence mode
- Optional provider credentials only when a specific licensed integration is being configured

### 1. Clone the repository

~~~bash
git clone https://github.com/rudraksha127/Finance-Ai.git
cd Finance-Ai
~~~

### 2. Install the JavaScript workspace dependencies

~~~bash
npm install
~~~

### 3. Configure local environment

~~~bash
cp .env.example .env
~~~

On Windows PowerShell:

~~~powershell
Copy-Item .env.example .env
~~~

The example configuration defaults to local development persistence. Review .env.example before starting. Replace local placeholder secrets with strong values for any shared or deployed environment. Never commit .env or provider credentials.

### 4. Start the Next.js and NestJS applications

~~~bash
npm run dev
~~~

The root script starts both workspaces:

- Web application: http://localhost:3000
- NestJS API: http://localhost:4000

You can also start them separately:

~~~bash
npm run dev:web
npm run dev:api
~~~

### 5. Optional: use PostgreSQL

The NestJS persistence layer supports a local JSON development store and a Prisma/PostgreSQL mode.

To use PostgreSQL:

1. Provision a PostgreSQL database.
2. Set PERSISTENCE_MODE=postgres.
3. Set a valid DATABASE_URL in .env.
4. Generate the Prisma client and apply the repository migrations.

~~~bash
npm run prisma:generate --workspace=@trader-king/api
npx prisma migrate deploy --schema apps/api/prisma/schema.prisma
~~~

Do not treat the local JSON fallback as production multi-user persistence. Validate migrations, backups, transaction behavior and isolation before deployment.

## Running the Python research engine

The Python engine is a separate application from the Next.js/NestJS product layer.

### 1. Create a virtual environment

~~~bash
python -m venv .venv
~~~

Activate it:

~~~bash
# macOS / Linux
source .venv/bin/activate

# Windows PowerShell
.venv\Scripts\Activate.ps1
~~~

### 2. Install Python dependencies

~~~bash
python -m pip install --upgrade pip
pip install -r requirements.txt
~~~

### 3. Run the controlled data pipeline

Start with a dry run to inspect the planned work:

~~~bash
python -m scripts.run_pipeline --instrument AAPL --dry-run
~~~

Run the pipeline when the configured source, date range and local environment are ready:

~~~bash
python -m scripts.run_pipeline --instrument AAPL
~~~

The pipeline reuses the existing ingestion, cleaning, feature, label and dataset engines. It uses watermarks, bounded retries, locking, quality gates and run records. Read [Autonomous Data Pipeline Implementation](docs/AUTONOMOUS_DATA_PIPELINE_IMPLEMENTATION.md) before scheduling recurring jobs.

### 4. Train, evaluate and inspect

The engine also provides explicit commands for individual research stages. The exact feature, label, dataset and model versions must be kept compatible.

~~~bash
# Generate features and labels from prepared/cleaned data
python -m scripts.run_features --ticker AAPL
python -m scripts.run_labels --ticker AAPL

# Build a versioned dataset
python -m scripts.run_dataset --ticker AAPL

# Train a baseline model against an existing dataset version
python -m scripts.run_model --model logistic_regression --dataset-version v0.3

# List model registry records
python -m scripts.run_registry --list
~~~

The standalone feature/label commands assume their required cleaned inputs and sufficient warm-up history already exist. Follow the relevant implementation blueprints and version metadata rather than copying version values blindly.

### 5. Start the Python research API

~~~bash
python -m scripts.run_api
~~~

By default, the research API is served at http://127.0.0.1:8000. Its documented endpoints include health/readiness, prediction, model/version information and read-only research data.

To connect the NestJS application to the Python service, configure:

~~~dotenv
ML_ENGINE_URL=http://127.0.0.1:8000
ML_ENGINE_TIMEOUT_MS=2500
~~~

The NestJS bridge must continue to expose clear provenance and timeouts. If the Python service is offline, demo responses must remain explicitly labelled.

### 6. Retained Vite research dashboard

The original research dashboard in dashboard/ is retained while the Next.js product experience evolves. It is not part of the root npm workspaces.

~~~bash
cd dashboard
npm ci
npm run dev
~~~

The dashboard's documented local development address is http://localhost:5173. Its research-mode restrictions and read-only data contracts are described in [UI_UX_BLUEPRINT.md](docs/UI_UX_BLUEPRINT.md).

## Quality and testing

Run the JavaScript monorepo checks from the repository root:

~~~bash
npm run typecheck
npm test
npm run lint
npm run build
~~~

Run the Python research test suite:

~~~bash
pytest tests/ -v
~~~

Optional Python quality checks:

~~~bash
black --check src tests scripts
isort --check-only src tests scripts
ruff check src tests scripts
~~~

For a meaningful change, add or update:

- Unit tests for domain rules and calculations.
- Contract tests for module/provider boundaries.
- Integration tests for persistence, API and ML-bridge behavior.
- Temporal/leakage tests for market and model data.
- Failure-injection tests for retries, stale sources and partial failures.
- End-to-end tests for user-critical workflows.
- Documentation and acceptance criteria.

The historical Python MVP QA result is documented in [MVP Integration QA Report](docs/MVP_INTEGRATION_QA_REPORT.md). It records a verified research workflow at the time of that run; it is not a substitute for running the current repository's complete test and build commands.

## Security, risk and data rights

This is financial software. Safety and data integrity are core product requirements.

### Research and model integrity

- Preserve immutable raw inputs where source terms permit.
- Record source, event, publication, ingestion and availability timestamps.
- Use availability time for point-in-time joins.
- Keep train, validation and test periods chronological.
- Prevent future-data leakage in features, labels and evaluation.
- Include transaction costs and slippage in backtests.
- Separate ML classification metrics from financial performance.
- Preserve weak and negative research results.
- Never promote a candidate model solely because it is newer.
- Label historical simulations and estimated probabilities accurately.

### Trading and authorization

- Current product architecture is research/decision-support focused.
- Broker settings currently describe read-only synchronization.
- No autonomous order-placement capability is claimed as implemented.
- A future execution subsystem requires a separately reviewed order state machine, broker capability checks, deterministic pre-trade risk gates, owner authorization, audit trail, reconciliation and emergency kill switch.
- CRO risk controls and compliance/security restrictions must be independent of CEO/agent orchestration.
- AI models must not directly bypass deterministic authorization or risk controls.

### Credentials and user data

- Keep secrets in environment variables or an approved encrypted secret store.
- Never commit API keys, broker tokens, passwords, OTPs or private user/account data.
- Scope broker credentials to the minimum permissions needed.
- Isolate user accounts, portfolios, workspaces and research memory.
- Log access and security-sensitive actions without exposing secrets.
- Define backup, restore, retention and deletion procedures before production use.

### Market-data licensing

Exchange and vendor data can carry distinct display, non-display, storage, model-training and redistribution rights. Verify written entitlements for each provider and use case before enabling a feed. A successful API request does not prove a right to store, train on, display or redistribute the returned data.

### No financial guarantee

Trader King is a research and decision-support project. Model probabilities and historical backtests do not guarantee future outcomes. Nothing in this repository is a promise of return or a substitute for professional financial, legal or tax advice.

## Development roadmap

The goal is to evolve the repository in controlled increments without losing existing functionality.

| Stage | Focus | Intended outcome |
|---|---|---|
| 0. Baseline audit | Route, endpoint, schema, dependency and test inventory | Verified baseline and capability traceability |
| 1. Modular foundation | Shared contracts, module boundaries, provider ports, feature flags and migrations | Safe extension points |
| 2. Product workspace | Executive command center, workspace layouts and navigation | Unified Trader King experience |
| 3. Market/data integrations | Licensed historical/live sources, normalization, entitlements and monitoring | Trusted source layer |
| 4. Brokerage and portfolio | Broker adapters, account sync, portfolio and reconciliation | Unified account visibility |
| 5. Quant and strategy | Research integration, model lifecycle, strategy registry and validation | End-to-end research lifecycle |
| 6. Risk and governance | Independent controls, approvals, policies and audit | Enforced operating boundaries |
| 7. Personal Quant OS | CEO, executive roles, specialist agents, memory and durable workflow runtime | Bounded autonomous research organization |
| 8. Paper and forward testing | Replay, paper trading, operational acceptance | Evidence before any live capability |
| 9. Controlled execution research | Separate regulatory, broker and risk architecture review | Decision on whether and how live execution may be enabled |
| 10. Scale and enterprise | Tenant isolation, deployment hardening, APIs and institutional controls | Commercial/enterprise readiness assessment |

The MPFM research backlog preserves the agreed **D0 → D1 → D2 → D3 → D4** execution order. Do not reorder dependent work without updating the architecture decision and its acceptance criteria.

## Documentation map

### Product and platform architecture
| [Trader King Product Documentation](docs/product/README.md) | Master index for the complete product, architecture, research, security, data, UI/UX and delivery documentation programme |
| [Repository Baseline Audit](docs/product/REPOSITORY_BASELINE_AUDIT.md) | Code-level route, API, schema, testing, security and production-gap audit |
| [Security Threat Model](docs/product/SECURITY_THREAT_MODEL.md) | Trust boundaries, threat analysis, security findings, agent controls and remediation gates |
| [API Endpoint Audit](docs/product/API_ENDPOINT_AUDIT.md) | Complete 100-handler inventory, access controls, validation and service/data-source findings |
| [Data Architecture & Governance](docs/product/DATA_ARCHITECTURE_AND_GOVERNANCE.md) | Canonical data model, point-in-time correctness, provenance, provider entitlements, storage and governance |

| Document | Purpose |
|---|---|
| [ADR-0031 — Trader King Platform Stack](docs/adr/ADR-0031-trader-king-platform-stack.md) | Accepted Next.js, NestJS, PostgreSQL and Python ML-bridge decision |
| [System Architecture](docs/SYSTEM_ARCHITECTURE.md) | Python research-system architecture |
| [Architecture Principles](docs/ARCHITECTURE_PRINCIPLES.md) | Layer responsibilities and engineering rules |
| [Current State](docs/CURRENT_STATE.md) | Existing research-engine implementation status |
| [Engineering Constitution](docs/ENGINEERING_CONSTITUTION.md) | Coding and data-integrity standards |
| [Project Bible](docs/PROJECT_BIBLE.md) | Canonical project reference |

### Data, models and research

| Document | Purpose |
|---|---|
| [Data Architecture](docs/DATA_ARCHITECTURE.md) | Data lifecycle and storage design |
| [Data Ingestion Blueprint](docs/DATA_INGESTION_BLUEPRINT.md) | Historical source ingestion |
| [Feature Catalog](docs/FEATURE_CATALOG.md) | Approved feature definitions |
| [Dataset Builder Blueprint](docs/DATASET_BUILDER_BLUEPRINT.md) | Versioned datasets and chronological splits |
| [Baseline Model Blueprint](docs/BASELINE_MODEL_BLUEPRINT.md) | Baseline model design |
| [Evaluation & Backtesting Blueprint](docs/EVALUATION_BACKTESTING_BLUEPRINT.md) | Backtest and walk-forward methodology |
| [Risk Decision Engine Blueprint](docs/RISK_DECISION_ENGINE_BLUEPRINT.md) | Research decision and risk semantics |
| [MPFM Research Master](docs/research/MPFM_RESEARCH_MASTER.md) | MPFM research direction and evidence |
| [Trading System Design](docs/research/FINANCE_AI_TRADING_SYSTEM_DESIGN.md) | Personal multi-market trading intelligence proposal |

### Product integration and AI extensions

| Document | Purpose |
|---|---|
| [Market Data & Broker Integration Research](docs/research/MARKET_DATA_AND_BROKER_INTEGRATION.md) | Provider capabilities, data rights and integration gaps |
| [Multi-Agent Execution Blueprint](docs/research/MPFM_AUTONOMOUS_MULTI_AGENT_EXECUTION_BLUEPRINT.md) | Proposed Personal Quant OS agent control plane |
| [Development Backlog](docs/research/DEVELOPMENT_BACKLOG.md) | Workstreams and D0–D4 dependency order |
| [Research Hub](docs/research/README.md) | Index of ongoing research |
| [UI/UX Blueprint](docs/UI_UX_BLUEPRINT.md) | Original research dashboard UX requirements |
| [MVP Integration QA Report](docs/MVP_INTEGRATION_QA_REPORT.md) | Historical end-to-end research QA evidence |
| [MVP Release Notes](docs/MVP_RELEASE_NOTES.md) | Research MVP release details |

## Contributing

This repository is evolving from a research platform into a larger financial intelligence product. Changes should be incremental, reviewable and evidence-backed.

Before adding or changing a capability:

1. Inspect the existing implementation and relevant architecture decisions.
2. Check whether an authoritative module or data source already exists.
3. Define the domain owner, contracts, dependencies and failure behavior.
4. Add tests and acceptance criteria before marking the capability complete.
5. Preserve existing research artifacts, model versions and audit history.
6. Update the relevant documentation and implementation status.
7. Keep demo, planned, blocked and production-integrated capabilities clearly distinguished.

Avoid speculative abstractions, premature microservices and duplicate registries or monitoring systems. Prefer a modular monolith with ports/adapters until measured requirements justify a separate service.

## License

A repository-level LICENSE file was not present in the inspected repository tree when this README was updated. Do not assume that public visibility grants permission to reuse the code or research artifacts. Add an explicit license or contact the repository owner for permission before redistribution or reuse.
