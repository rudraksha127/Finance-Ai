# Trader King — Capability Register

**Baseline:** 2026-11-29  
**Purpose:** Trace the combined Finance-Ai, Trader King and Personal Quant OS scope from idea to verified implementation.  
**Status:** Initial repository-grounded register. This is not yet a complete route/API/schema audit.

---

## 1. Status definitions

| Status | Meaning |
|---|---|
| Implemented — research | Function exists in the Python research engine; scope is limited to the documented research behavior |
| Code present — verify | A route/module/service exists, but end-to-end behavior and production readiness need a fresh audit |
| Partial | A foundation exists but important workflow, provider, security or operational pieces are missing |
| Planned | Accepted product capability not yet evidenced as implemented |
| Blocked / conditional | Depends on external data rights, broker approval, legal review, provider access or infrastructure |
| Not in current architecture | Explicitly excluded by an accepted ADR or current safety boundary |

A UI route, design file, API documentation page or seeded fixture is not proof of a production integration.

## 2. Product and experience

| ID | Capability | Origin | Baseline status | Acceptance evidence required |
|---|---|---|---|---|
| PROD-001 | Unified Trader King product identity | Trader King + PQOS | Planned product identity; README updated | Product surfaces and docs use consistent identity |
| PROD-002 | Preserve existing Finance-Ai research engine | Finance-Ai | Implemented architecture decision | Regression suite and Python artifacts remain valid |
| PROD-003 | Personal Quant OS as integrated intelligence layer | PQOS | Planned | Agent/control-plane contracts and workflows implemented |
| PROD-004 | Hybrid Executive Command Center + Trading Terminal | BOTH | Planned UX baseline | Usability-tested default workspace |
| PROD-005 | Adaptive information density | BOTH | Planned UX baseline | Compact trading tables and spacious executive layouts |
| PROD-006 | Independent dark/light/custom workspace themes | BOTH | Planned UX baseline | Preferences persist independently per workspace |
| PROD-007 | Drag-and-drop widget layout | BOTH | Planned | Add, move, resize, remove, save and restore widgets |
| PROD-008 | Multiple saved workspaces | BOTH | Planned | Named workspace CRUD, duplicate and restore behavior |
| PROD-009 | Multimodal CEO interface | PQOS + TK | Planned | Chat, voice, visual context and notification workflows |
| PROD-010 | Clarification center | PQOS | Planned | Ask for material missing/conflicting inputs with decision history |
| PROD-011 | Separate approval center | PQOS | Planned | Consequential actions require explicit scoped authorisation |
| PROD-012 | Responsive desktop/tablet/mobile UX | Trader King | Code present — verify | Breakpoint, accessibility and device-level E2E tests |
| PROD-013 | 69-screen product-surface target | Trader King ADR-0031 | Target documented; route parity audit pending | Screen inventory mapped to routes, states and acceptance tests |

## 3. Existing product application

| ID | Capability | Origin | Baseline status | Acceptance evidence required |
|---|---|---|---|---|
| APP-001 | Registration, login and session handling | Trader King | Code present — verify | Auth integration tests, session expiry and security review |
| APP-002 | OTP and account verification | Trader King | Code present — verify | Delivery provider, abuse controls and verified flow |
| APP-003 | User onboarding and preferences | Trader King | Code present — verify | Full flow and persistence tests |
| APP-004 | Dashboard and market summary | Trader King | Code present — demo/catalog data present | Source-backed API data and provenance tests |
| APP-005 | Watchlists and instrument lookup | Trader King | Code present — verify | CRUD, identity and user isolation tests |
| APP-006 | AI scanner and opportunity detail | Trader King | Code present — mixed model/catalog paths | Model lineage, source provenance and no-demo-as-live tests |
| APP-007 | Trade planner and risk calculator | Trader King | Code present | Boundary/property tests and authoritative server-side calculation |
| APP-008 | Portfolio, positions and holdings views | Trader King | Code present — demo values present | Broker reconciliation and no hardcoded financial values |
| APP-009 | Alerts and notifications | Trader King | Code present — verify | Delivery, deduplication, preference and retry tests |
| APP-010 | Trade journal and performance views | Trader King | Code present — verify | Reconciliation to confirmed fills and audit trail |
| APP-011 | Research, strategies and backtest views | Trader King | Code present — verify | Python engine contract and version consistency |
| APP-012 | Broker connection settings | Trader King | Read-only UI/service foundation present | Provider OAuth, encrypted tokens and real account read sync |
| APP-013 | User settings, risk preferences and security settings | Trader King | Code present — verify | Persistence and authorisation tests |
| APP-014 | Command palette, sidebar and app shell | Trader King | Code present — verify | Route inventory, keyboard and accessibility tests |

## 4. Python research and quantitative core

| ID | Capability | Origin | Baseline status | Acceptance evidence required |
|---|---|---|---|---|
| QNT-001 | Historical Yahoo OHLCV adapter | Finance-Ai | Implemented — daily/weekly/monthly only | Source freshness, adapter contract and idempotency tests |
| QNT-002 | Raw immutable data storage and ingestion journal | Finance-Ai | Implemented — documented | Hash/immutability and metadata verification |
| QNT-003 | Data cleaning and validation engine | Finance-Ai | Implemented — documented | Existing VAL rules and regression tests |
| QNT-004 | Corporate-action adjustment foundation | Finance-Ai | Implemented — documented | Split/bonus/dividend edge-case tests |
| QNT-005 | Data-quality score and audit trail | Finance-Ai | Implemented — documented | Quality rule and audit integrity tests |
| QNT-006 | 52 approved causal MVP features | Finance-Ai | Implemented — documented | Feature registry and leakage tests |
| QNT-007 | UP/DOWN/HOLD labels | Finance-Ai | Implemented — documented | Horizon, threshold and invalid-window tests |
| QNT-008 | Chronological versioned dataset builder | Finance-Ai | Implemented — documented | Split isolation, purge/embargo and hash checks |
| QNT-009 | Logistic regression baseline | Finance-Ai | Implemented — documented | Reproducibility and test-split protection |
| QNT-010 | Random forest baseline | Finance-Ai | Implemented — documented | Reproducibility and test-split protection |
| QNT-011 | Temporal LSTM research model | Finance-Ai | Implemented — candidate research model | Artifact and causal-sequence tests |
| QNT-012 | Ensemble and probability calibration | Finance-Ai | Implemented — candidate research state | Calibration and out-of-sample validation |
| QNT-013 | Static and walk-forward backtesting | Finance-Ai | Implemented — documented | Re-run accepted evaluation protocol |
| QNT-014 | Cost/slippage scenario evaluation | Finance-Ai | Implemented — documented | Cost monotonicity and execution assumption tests |
| QNT-015 | Research-only FastAPI inference | Finance-Ai | Implemented — research mode | Health/readiness and model-version contract tests |
| QNT-016 | Incremental data pipeline | Finance-Ai | Implemented — documented | Watermark, failure recovery and immutability tests |
| QNT-017 | Data/model drift detection | Finance-Ai | Implemented — monitoring only | False-positive and minimum-sample tests |
| QNT-018 | Candidate retraining and promotion gates | Finance-Ai | Implemented — documented | Failed candidate cannot replace active model |
| QNT-019 | Model registry and rollback | Finance-Ai | Implemented — documented | Atomic promotion, integrity and rollback tests |
| QNT-020 | Python operational health engine | Finance-Ai | Implemented — documented | Failure-injection and aggregation tests |
| QNT-021 | Point-in-time multimodal feature framework | Finance-Ai | Implemented — fixtures/framework; licensed source pending | Availability-time tests and licensed archive acceptance |
| QNT-022 | Market regime and cross-asset intelligence | PQOS + TK | Partial / research target | Defined methodology, source set and independent evaluation |
| QNT-023 | Alpha discovery and research hypothesis lifecycle | PQOS | Planned extension | Hypothesis registry, experiment protocol and evidence chain |
| QNT-024 | Strategy registry and strategy version lifecycle | PQOS + TK | Partial / planned integration | Versioned strategy contract and promotion/retirement tests |
| QNT-025 | Options, order-flow and market microstructure research | PQOS + TK | Planned / data-dependent | Licensed suitable-resolution data and out-of-sample study |
| QNT-026 | Financial NLP and event-impact research | PQOS + TK | Planned / source-dependent | Licensed point-in-time news/filings archive and leakage tests |
| QNT-027 | HFT-style research | PQOS + TK | Separate conditional research track | Market-data rights, latency measurement, economic and regulatory feasibility |

## 5. Market data and instruments

| ID | Capability | Origin | Baseline status | Acceptance evidence required |
|---|---|---|---|---|
| DAT-001 | Canonical instrument/security master | Finance-Ai + TK | Partial foundation present | Cross-provider identity and corporate-action reconciliation |
| DAT-002 | Exchange calendar and session awareness | TK + Finance-Ai | Code/documentation foundation present | Holiday, special session and timezone tests |
| DAT-003 | Normalised market event schema | Finance-Ai + PQOS | Partial foundation present | Versioned contract across live and historical sources |
| DAT-004 | Live market WebSocket ingestion | TK + PQOS | Provider/demo foundation only | Licensed feed, reconnect, gap, ordering and freshness tests |
| DAT-005 | Intraday historical data | TK + PQOS | Provider-dependent | Coverage and quality acceptance by instrument/interval |
| DAT-006 | Full depth/order-book history | PQOS + TK | Conditional | Exchange/vendor entitlement and data suitability |
| DAT-007 | NSE/BSE exchange-wide licensed market feed | TK | Blocked pending procurement/rights | Written contract and source acceptance |
| DAT-008 | MCX live/historical feed | TK | Blocked pending provider and entitlement | Written segment rights, coverage and integration tests |
| DAT-009 | NCDEX/other market coverage | PQOS + TK | Future evaluation | Provider, product and exchange-access review |
| DAT-010 | Fundamentals and corporate data | PQOS + TK | Framework/fixtures; production source pending | Licensed point-in-time archive and restatement policy |
| DAT-011 | Financial news and event data | PQOS + TK | Framework/design target | Licensed archive, publication timestamp and event-quality tests |
| DAT-012 | Macro and global market sources | PQOS + TK | Target source list | Provider coverage, revisions and timezone validation |
| DAT-013 | Data lineage and entitlement enforcement | PQOS | Partial foundation; product-wide gate pending | Rights checks at ingestion, storage, model use and display |
| DAT-014 | Data freshness, gap and duplicate monitoring | Finance-Ai + TK | Partial foundation present | Real-stream acceptance and alert tests |

## 6. Brokerage, portfolio and execution

| ID | Capability | Origin | Baseline status | Acceptance evidence required |
|---|---|---|---|---|
| BRK-001 | Broker adapter interface and capability registry | PQOS + TK | Planned extension | Contract tests and capability-driven UI |
| BRK-002 | Zerodha/Kite account adapter | TK | Candidate; production integration not evidenced | OAuth/session, account and error acceptance |
| BRK-003 | Upstox account adapter | TK | Candidate; production integration not evidenced | API policy, account and rate-limit acceptance |
| BRK-004 | Angel One SmartAPI adapter | TK | Candidate; production integration not evidenced | Token, feed and account acceptance |
| BRK-005 | Groww Trade API adapter | TK | Candidate; production integration not evidenced | Current endpoint and permission acceptance |
| BRK-006 | DhanHQ adapter | PQOS + TK | Later candidate | Capability, binary feed and account tests |
| BRK-007 | FYERS adapter | PQOS + TK | Later candidate | Current documentation and entitlement tests |
| BRK-008 | Multi-account portfolio aggregation | PQOS + TK | Partial product model; authoritative sync pending | Broker reconciliation and account isolation |
| BRK-009 | Funds, margin and charges visibility | TK | Demo/contract foundation; live adapter pending | Broker-sourced field and currency reconciliation |
| BRK-010 | Order and trade history visibility | TK | Demo/read-only presentation present | Confirmed broker event/fill data |
| BRK-011 | Position and holdings reconciliation | TK | Partial/demo | Quantity, average price, corporate actions and break handling |
| BRK-012 | Order state machine | PQOS + TK | Planned for future execution boundary | Idempotency and uncertain-state recovery tests |
| BRK-013 | Smart order routing | PQOS + TK | Future/conditional | Venue eligibility, rights, cost, funding and approval design |
| BRK-014 | Transaction-cost and slippage attribution | PQOS + TK | Backtest cost foundation exists; live execution attribution pending | Fill-level cost evidence |
| BRK-015 | Live order execution | PQOS + TK | Not in current architecture / disabled by ADR-0031 | Separate ADR, legal/broker approval and complete control-plane acceptance |
| BRK-016 | Emergency kill switch | PQOS | Target control | Failure-injection and outstanding-order policy tests |

## 7. Personal Quant OS and workflow automation

| ID | Capability | Origin | Baseline status | Acceptance evidence required |
|---|---|---|---|---|
| AI-001 | CEO master orchestrator | PQOS | Planned | Deterministic task plan and audit records |
| AI-002 | Ten executive role identities | PQOS | Defined in product design | Role contracts, permissions and tested responsibilities |
| AI-003 | Eighteen specialist role identities | PQOS | Defined in product design | Role contracts, tool boundaries and evaluations |
| AI-004 | Persistent agent runtime | PQOS | Not evidenced as implemented | Durable task state and restart recovery |
| AI-005 | Agent task delegation and handoff | PQOS | Planned | Idempotent workflow and ownership tests |
| AI-006 | Agent memory and research knowledge | PQOS | Planned | User-scoped memory, provenance and deletion policy |
| AI-007 | Agent tool permission system | PQOS | Planned | Deny-by-default policy and negative tests |
| AI-008 | Model/provider gateway | PQOS | Planned | Provider contract tests, budget and fallback tests |
| AI-009 | Durable workflow orchestration | PQOS | Proposed; Temporal candidate | Retry, timeout, cancellation, replay and approval-signal tests |
| AI-010 | Clarification and approval workflow | PQOS | Planned | Clarification differs from authorisation; explicit audit tests |
| AI-011 | Agent evaluation and red-team testing | PQOS | Planned | Tool-use, evidence, prompt injection and regression suite |
| AI-012 | AI cost and budget controls | PQOS | Planned | Per-task, role, user and provider budgets |
| AI-013 | Voice interaction and speech output | PQOS + TK | Planned | Consent, interruption, auth and failure-state tests |
| AI-014 | Proactive recommendations and alerts | PQOS + TK | Partial notification foundation; AI triggers planned | Deduplication, severity and false-alert controls |

## 8. Governance, security and operations

| ID | Capability | Origin | Baseline status | Acceptance evidence required |
|---|---|---|---|---|
| GOV-001 | Independent deterministic risk engine | PQOS + TK | Risk calculations and decision rules exist; central control plane partial | Server-side limits and veto tests |
| GOV-002 | Policy and permission engine | PQOS | Partial foundation; broader policy layer planned | Negative authorisation tests for users/agents/tools |
| GOV-003 | Compliance controls and records | PQOS | Planned | Legal requirements mapped to workflows |
| GOV-004 | Immutable decision and execution audit | PQOS + TK | Existing audit foundations; complete coverage verify | End-to-end event and retention tests |
| GOV-005 | Encrypted broker credential vault | PQOS + TK | Production-grade implementation not evidenced | Secret scanning, encryption, rotation and access audit |
| GOV-006 | Tenant isolation | PQOS + TK | User model exists; full tenant isolation not verified | Cross-tenant penetration and data-access tests |
| GOV-007 | MFA and session security | TK | Auth foundation present; comprehensive MFA status verify | MFA, expiry, revocation and replay tests |
| GOV-008 | Observability and incident management | Finance-Ai + TK | Python operations engine exists; unified product view partial | Metrics, traces, alerts and incident lifecycle tests |
| GOV-009 | Backups and disaster recovery | PQOS + TK | Production readiness not evidenced | Restore test and recovery objectives |
| GOV-010 | CI/CD and deployment safety | PQOS + TK | Repo scripts exist; production pipeline audit pending | Reproducible builds, environment gates and rollback |
| GOV-011 | Data retention and deletion | PQOS + TK | Requirements not fully defined | Source-specific retention and user deletion verification |
| GOV-012 | Compliance/risk kill-switch governance | PQOS | Planned | Independent authority, test evidence and audited state |

## 9. Requirement traceability rules

Every requirement must ultimately include:

- Requirement ID (stable; do not recycle).
- Original source or idea origin.
- Product module and domain owner.
- Current repository evidence: file, route, controller, service, model or document.
- Implementation status.
- Dependencies and external blockers.
- Data entitlement and security classification.
- API/event/schema references.
- Unit, integration, E2E and failure-injection tests.
- Acceptance criteria and evidence link.
- Target milestone and release version.
- Decision/ADR references where applicable.

### Status promotion gates

- A requirement cannot be marked **Implemented** because a screen or service class exists.
- It must have the complete intended behavior, contract validation and appropriate tests.
- A provider integration cannot be marked **Connected** without a real authorised account and successful acceptance run.
- Market data cannot be marked **Production** without verified rights for the actual use case.
- Live execution cannot be marked **Enabled** without the separate legal, broker, security, risk and owner-authorization gates.
- A model cannot be marked **Approved/Active** without the existing registry's promotion rules and declared evaluation protocol.

## 10. Initial source references

- [Repository README](../../README.md)
- [ADR-0031 — Trader King Platform Stack](../adr/ADR-0031-trader-king-platform-stack.md)
- [Current State](../CURRENT_STATE.md)
- [Trading System Design](../research/FINANCE_AI_TRADING_SYSTEM_DESIGN.md)
- [Market Data & Broker Integration Research](../research/MARKET_DATA_AND_BROKER_INTEGRATION.md)
- [MPFM Autonomous Multi-Agent Blueprint](../research/MPFM_AUTONOMOUS_MULTI_AGENT_EXECUTION_BLUEPRINT.md)
- [MPFM Development Backlog](../research/DEVELOPMENT_BACKLOG.md)
- [Target Architecture](TARGET_ARCHITECTURE.md)
- [Research & Regulatory Baseline](RESEARCH_AND_REGULATORY_BASELINE.md)

---

**Important:** This is the initial capability baseline recovered from current product decisions and repository documentation/code review. The next audit must reconcile every item against the full Next.js route inventory, NestJS controllers/providers, Prisma schema, Python modules, tests and deployment workflows. Until that reconciliation is complete, do not call this register 100% exhaustive.
