# Trader King — Master Product Charter

**Product identity:** Trader King — Powered by Personal Quant OS  
**Repository:** rudraksha127/Finance-Ai  
**Baseline:** 2026-11-29  
**Document status:** Product direction and requirements baseline; not a claim that every target capability is implemented.

---

## 1. Executive summary

Trader King is intended to evolve the existing Finance-Ai repository into a modular financial intelligence and quantitative operating platform.

It combines:

1. **Trader King product layer:** user-facing financial workspace, market intelligence, trading decision support, portfolio and broker workflows, research tools and system operations.
2. **Finance-Ai research core:** historical data processing, point-in-time feature and label generation, immutable datasets, model training, model registry, backtesting, drift monitoring, controlled retraining and research inference.
3. **Personal Quant OS intelligence layer:** planned CEO orchestration, executive role identities, specialist agents, research memory, durable workflows, evidence handling, clarification, approvals and governance.

The three are not separate products. They are distinct responsibility layers within one evolving platform.

The first operating objective is a dependable owner-operated research and decision-support system. The architecture should be designed so that secure multi-user and enterprise capabilities can be introduced later without exposing one user's data, credentials, portfolio, research memory or permissions to another.

## 2. Product vision

Provide one environment in which a user can move through a controlled financial research and decision lifecycle:

**Observe → Interpret → Hypothesise → Research → Validate → Decide → Authorise → Monitor → Attribute → Learn**

The platform should help answer:

- What is happening in the market and why?
- What market regime may be active?
- What evidence supports or conflicts with a potential opportunity?
- What is the relevant time horizon and invalidation condition?
- What could execution cost after fees, spread, slippage and liquidity effects?
- Does the portfolio have capacity and risk budget for the proposed exposure?
- Is the data current, complete, licensed and suitable for this use?
- Which model, dataset, strategy and policy produced this output?
- Should the correct decision be WAIT or NO_TRADE?
- What requires clarification or explicit owner approval?

The platform must not promise predictive certainty or guaranteed returns.

## 3. Product positioning

**Category:** AI-powered financial intelligence and quantitative operating platform.

**Positioning statement:** Trader King connects market intelligence, quantitative research, strategy evaluation, portfolio and risk workflows, broker account operations and governed AI assistance in one modular application.

**Differentiation hypothesis:** The advantage is not the number of AI agents or dashboard widgets. It is the traceable connection between source data, research evidence, model outputs, portfolio context, deterministic controls, human authorisation and post-decision attribution.

### Capability inspirations

The product may learn from publicly observable capability patterns in institutional financial terminals, portfolio/risk platforms, quantitative trading firms, operational decision systems, agent platforms and observability products. These are design references only. Trader King must not imply access to, reproduce, or claim equivalence with proprietary systems, data, algorithms or performance of those organisations.

## 4. Product outcomes

### User outcomes

- One configurable workspace for financial and research operations.
- Clear distinction between live, delayed, historical, simulated, demo and unavailable data.
- Explainable opportunity analysis with evidence, conflicts, probability calibration context and invalidation.
- Reproducible research and backtests.
- Unified view of permitted broker account state.
- Portfolio-level risk visibility.
- Actionable alerts, decision requests and operational status.
- Persistent and searchable research/decision history.
- Safe progression from research to paper testing and, only after separate review, any live execution.

### Engineering outcomes

- Existing research engine remains reproducible and independently testable.
- Domain modules evolve without unrelated module changes.
- Broker and data providers are replaceable through adapters.
- Contracts are versioned and validated at boundaries.
- Every important output has provenance, timestamps and version identity.
- Failures are observable, recoverable and auditable.
- Multi-user isolation is enforceable before commercial multi-user launch.

## 5. Product principles

1. **Preserve before extending.** Existing verified Finance-Ai behavior must remain protected by regression tests.
2. **Evidence before promotion.** New models and strategies must pass declared validation gates.
3. **No-trade is a first-class outcome.** Weak, stale, conflicting or uneconomic evidence must suppress action.
4. **Point-in-time correctness.** Features and model decisions may use only data available at the decision timestamp.
5. **Deterministic financial controls.** Risk, authorisation, order state and limits cannot depend solely on an LLM response.
6. **AI transparency.** Distinguish observed facts, computed metrics, model estimates, generated hypotheses and recommendations.
7. **Provider independence.** No provider SDK or vendor-specific model type should leak into core domain contracts.
8. **Least privilege.** Each user, agent, service and integration receives only required permissions.
9. **Human control at consequential boundaries.** Clarification resolves ambiguity; approval authorises a specific action.
10. **Measured complexity.** Begin as a modular monolith; split services only when latency, scale, deployment or fault-isolation evidence justifies it.
11. **No hidden data-rights assumptions.** Personal API access must not be assumed to permit commercial display, model training or redistribution.
12. **No performance guarantees.** Historical returns, model probabilities and simulations are not guarantees of future results.

## 6. Intended users and operating contexts

| Persona | Primary need | Initial availability |
|---|---|---|
| Product owner / individual operator | Configure mandates, data, accounts, limits and decisions | Initial priority |
| Quant researcher | Hypotheses, datasets, experiments, model evaluation and reproducibility | Initial priority |
| Active trader | Market terminal, watchlists, instrument analysis and decision support | Initial product scope |
| Portfolio operator | Holdings, exposures, risk and account reconciliation | Initial product scope, subject to data |
| System operator | Feed health, job health, security, audit and incident response | Initial product scope |
| Research team | Shared research with controlled permissions and evidence | Later multi-user phase |
| Trading firm / asset manager | Team workflow, mandates, oversight and enterprise controls | Later, subject to regulatory and product review |
| Broker or data partner | Contracted integration and API consumption | Later partnership scope |

Initial development is owner-operated. Multi-user and enterprise design is a target architecture, not a claim of current production multi-tenancy.

## 7. Scope and capability domains

### 7.1 Executive command center

- Overall platform state and data freshness.
- CEO briefing and operational summary.
- Portfolio and risk snapshot.
- Market regime and event summary.
- Strategy and model health.
- Pending clarifications and approvals.
- Agent/workflow activity.
- High-priority incidents and alerts.

### 7.2 Market intelligence

- Instrument and exchange master.
- Market overview, indices, sectors and breadth.
- Watchlists and configurable universes.
- Instrument detail and chart analysis.
- Quotes, candles and market depth where licensed and available.
- Futures, options, open interest, implied volatility and Greeks where supported.
- News, exchange announcements, corporate events and macro context.
- Market regime and cross-market intelligence.
- Data freshness, entitlement and source provenance.

### 7.3 Data intelligence and stewardship

- Source adapters and normalisation.
- Canonical instrument identifiers and corporate-action handling.
- Immutable raw-source records where contract terms permit.
- Event, publication, ingestion and availability timestamps.
- Data quality, gaps, duplicates, out-of-order and stale-feed detection.
- Source lineage and entitlement metadata.
- Point-in-time joins and revision/restatement handling.
- Retention, deletion and data-rights enforcement.

### 7.4 Quantitative research and MPFM

- Technical, statistical, time-series and other validated feature families.
- Financial state and market-regime representation.
- Hypothesis and experiment design.
- Statistical and ML model evaluation.
- Multi-model / multi-philosophy research where evidence supports it.
- Forecast horizons and calibrated probabilities.
- Feature importance and model diagnostics.
- Research notebooks, reports, memory and reproducibility.
- Model registry and controlled candidate promotion.
- Data/model drift monitoring and gated retraining.

### 7.5 Strategy engineering and simulation

- Strategy definitions and versions.
- Instrument universe and timeframe.
- Entry, exit, invalidation, sizing and time-stop rules.
- Backtesting and market replay.
- Walk-forward and out-of-sample validation.
- Fees, statutory charges, spread, slippage, liquidity and market-impact assumptions.
- Parameter sensitivity and robustness analysis.
- Stress and scenario testing.
- Paper trading and forward testing.
- Strategy monitoring, attribution, suspension and retirement.

### 7.6 Portfolio and risk

- Holdings, positions, cash and permitted account balances.
- Allocation, concentration and sector exposure.
- Correlation and factor exposure.
- Position sizing and risk budget.
- Drawdown, volatility, VaR and Expected Shortfall where methodology is defined.
- Margin and leverage visibility where broker data supports it.
- Stress testing and scenario analysis.
- Pre-trade and ongoing risk controls.
- Independent risk veto and emergency stop controls.

### 7.7 Brokerage and execution operations

- Broker connection and OAuth/token lifecycle.
- Account and capability discovery.
- Funds, holdings, positions and order/fill visibility.
- Broker-specific instruments, order types, limits and product permissions.
- Order state machine and reconciliation.
- Duplicate-order prevention and uncertain-state recovery.
- Execution quality and transaction-cost attribution.
- Future order routing only through a separately approved execution subsystem.

Broker connectivity and order execution are distinct capabilities. A read-only account adapter is not an execution adapter.

### 7.8 Financial operations

- Cash and capital accounting.
- Realised/unrealised P&L.
- Brokerage and transaction charges.
- Fees, levies and tax data where relevant and verified.
- Deposits/withdrawals and payout state where supported.
- Account reconciliation.
- Performance and operations reporting.

### 7.9 Personal Quant OS intelligence layer

- CEO master role for planning, delegation and reporting.
- Ten executive role identities.
- Eighteen specialist role identities.
- Agent task and workflow identities.
- Tool and data permissions.
- Research memory and evidence references.
- Structured agent outputs and evaluation.
- Model/provider routing behind an adapter.
- Task, token, latency and cost budgets.
- Human clarification and approval checkpoints.
- Durable workflow recovery, retries, cancellation and audit.

Role identities do not imply a need to run 28 separate LLM processes continuously. Agent work should be event-driven and bounded.

### 7.10 Governance, security and operations

- User identity, sessions and MFA.
- Tenant and workspace access controls.
- Encrypted secret and broker-token storage.
- Policy engine and authorisation.
- Compliance controls and audit trail.
- Agent safety and prompt/data-injection boundaries.
- Model governance and research approval.
- Monitoring, alerting and incident response.
- Backup, restore and disaster recovery.
- Deployment and release management.

## 8. Executive and specialist role model

### Executive council

| Role | Mandate |
|---|---|
| CEO | Master coordination, planning, delegation, reporting and escalation |
| CIO | Investment research and portfolio mandate |
| CTO | Architecture, engineering and technology operations |
| CRO | Independent risk management and veto |
| COO | Operational coordination and process quality |
| CMO | Chief Market Officer: market and cross-asset intelligence |
| CFO | Capital, accounting, fees and financial reporting |
| CDO | Data quality, lineage, governance and entitlements |
| CAIO | Model, agent and AI lifecycle |
| CCO | Compliance and regulatory controls |

### Specialist roles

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

CRO, CCO and CISO controls must be independent of CEO/agent orchestration. No agent may grant itself permissions or bypass a policy gate.

## 9. Product modes and autonomy

| Mode | Intended behavior | Current/target status |
|---|---|---|
| Research | Historical data, analysis, experiments, predictions and reports | Existing Python research API is research-only |
| Paper | Simulated orders and portfolio state with explicit simulated provenance | Target extension; verify implementation before claiming available |
| Shadow | Produce decisions alongside a live market feed without submitting orders | Target extension |
| Live | Broker order submission under broker/exchange rules and strict controls | Not enabled by current ADR-0031; requires separate ADR and approvals |

Autonomy levels:

- **L1:** intelligence, alerts and reporting.
- **L2:** research, hypothesis development, simulations and model evaluation.
- **L3:** paper/shadow operations and forward testing.
- **L4:** bounded live execution only after legal, broker, exchange, security, risk and owner-authorization gates are satisfied.

L4 is a future possibility, not an implementation commitment or automatic consequence of adding agents.

## 10. Product experience and UI/UX baseline

The accepted product baseline includes:

- Hybrid Executive Command Center and Trading Terminal.
- Dark/light and custom workspace themes with per-workspace preferences.
- Adaptive density: compact trading tables, spacious executive dashboards.
- Drag-and-drop widgets, resizable panels and saved workspaces.
- Multimodal interaction: chat, voice, visual dashboards, notifications and proactive recommendations.
- Clarification and approval center.
- Responsive desktop, tablet and mobile layouts.
- Clear loading, empty, error, stale-data, demo-data and disconnected states.
- Keyboard accessibility, focus visibility, reduced-motion support and accessible contrast.

ADR-0031 records a 69-screen Trader King product-surface target. The authoritative screen inventory and route-by-route implementation status must be maintained separately; a screen count must not be used as a proxy for completion.

## 11. Non-functional requirements

These are target quality attributes. Numeric service-level objectives must be established from workload measurement and provider contracts rather than invented.

### Reliability and resilience
- Bounded retries, timeouts, circuit breaking and idempotency for external operations.
- No duplicate order submission during ambiguous broker states.
- Durable job state and recoverable workflows for long-running operations.
- Graceful degradation when a provider, model or workflow service is unavailable.
- Explicit health/readiness states and incident alerts.

### Performance
- Market-data ingestion separated from LLM research operations.
- No LLM call for every incoming market tick.
- Batch and stream processing selected by measured throughput needs.
- Virtualized tables and efficient chart updates.
- Measured latency percentiles, queue lag and backpressure.

### Security and privacy
- Least privilege, MFA and short-lived scoped credentials where supported.
- Encrypt secrets and sensitive data in transit and at rest.
- Tenant-aware access and server-side authorisation.
- Audit security-sensitive and financial state transitions.
- No secrets or broker tokens in prompts, logs, source control or browser storage.

### Maintainability
- Domain modules with explicit ownership and dependency direction.
- Versioned contracts and database migrations.
- Adapter-based provider integrations.
- Automated regression, contract and failure-injection tests.
- Architecture decisions recorded and reviewed.

### Observability
- Structured logs, metrics and traces with correlation IDs.
- Data freshness, source health, model health and workflow health.
- Broker order reconciliation and execution discrepancies.
- Agent cost, tool activity, failures and approval state.
- Backup and recovery verification.

## 12. Success measures

Success is measured across independent dimensions; no single metric proves the product is good.

| Dimension | Example measure |
|---|---|
| Data quality | Completeness, freshness, gap rate, duplicate rate, timestamp validity |
| Research quality | Reproducibility, sample adequacy, out-of-sample stability, calibration |
| Strategy quality | Net-of-cost performance, drawdown, robustness, turnover and capacity |
| Execution quality | Reject rate, fill rate, slippage, latency and reconciliation breaks |
| Risk quality | Limit breaches, concentration, stress-loss and kill-switch tests |
| AI quality | Task completion, evidence coverage, tool correctness, human override and cost |
| Product quality | Workflow completion, usability, error rate and accessibility |
| Operations | Availability, recovery time, incident recurrence and backup restore success |
| Governance | Audit completeness, approval integrity and access-control violations |

Trading-performance thresholds must be agreed in a research protocol before evaluating candidates. Do not optimize a model against the final test set.

## 13. Explicit non-goals and prohibited assumptions

- Guaranteed profits or certain predictions.
- Treating model confidence as a probability unless calibrated and evaluated.
- Claiming HFT because a system consumes broker WebSockets.
- Assuming broker APIs provide exchange-wide commercial data rights.
- Assuming every broker exposes identical market segments, depth, order types or rate limits.
- Allowing an LLM to perform deterministic risk checks or grant financial permissions.
- Launching live autonomous execution before the required approvals and controls.
- Building an unrestricted group-chat agent system as the workflow runtime.
- Splitting into microservices without evidence.
- Claiming enterprise/SaaS readiness before tenant isolation and operational controls are tested.

## 14. Dependencies and open decisions

| Dependency / decision | Why it matters | Required resolution |
|---|---|---|
| Market-data rights for personal research | Determines what may be ingested, stored and used for models | Review each provider's terms |
| Market-data rights for multi-user display | Determines whether product may show market data to customers | Exchange-authorised vendor / written entitlement |
| Non-display data usage | Algorithms and automated decision support may trigger separate rights | Confirm contract and intended use with exchange/vendor |
| Historical data coverage | Determines research universes and backtest quality | Provider evaluation and sample acceptance |
| News/fundamental archive | Needed for point-in-time event/fundamental experiments | Licensed source with publication/availability timestamps |
| Broker API policy | Determines account sync, order path, IP and session requirements | Broker-by-broker capability and compliance review |
| Agent orchestration runtime | Determines durable workflow operations | Evaluate candidate runtime against current repo |
| Multi-user launch | Changes isolation, support and compliance requirements | Threat model and tenant isolation acceptance |
| Live execution | Material financial and regulatory risk | Separate ADR and qualified legal/broker review |

## 15. Delivery sequence

1. Repository baseline and capability traceability.
2. Modular contracts, boundaries and adapter foundation.
3. Consolidated product workspace and UI system.
4. Licensed data ingestion and provenance.
5. Broker/account adapters and reconciliation.
6. Research, model and strategy lifecycle integration.
7. Portfolio/risk and governance control planes.
8. Personal Quant OS agent runtime and approval workflows.
9. Paper/shadow testing and operational acceptance.
10. Separate evaluation of any live-execution capability.
11. Multi-user/enterprise controls and commercial readiness.

MPFM-specific work must preserve the agreed D0 → D1 → D2 → D3 → D4 order.

## 16. Source-of-truth references

The following repository documents remain authoritative for their specific implementation or research domains:

- [ADR-0031: Trader King Platform Stack](../adr/ADR-0031-trader-king-platform-stack.md)
- [Current State](../CURRENT_STATE.md)
- [Finance-Ai Trading System Design](../research/FINANCE_AI_TRADING_SYSTEM_DESIGN.md)
- [Market Data and Broker Integration Research](../research/MARKET_DATA_AND_BROKER_INTEGRATION.md)
- [MPFM Autonomous Multi-Agent Blueprint](../research/MPFM_AUTONOMOUS_MULTI_AGENT_EXECUTION_BLUEPRINT.md)
- [MPFM Development Backlog](../research/DEVELOPMENT_BACKLOG.md)
- [MPFM Research Master](../research/MPFM_RESEARCH_MASTER.md)
- [UI/UX Blueprint](../UI_UX_BLUEPRINT.md)

---

**Charter rule:** This document defines product intent. It does not certify that all listed modules exist, that any broker is connected, that data is licensed, that a model is profitable, or that live execution is authorised.
