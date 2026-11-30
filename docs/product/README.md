# Trader King Documentation Programme

**Product:** Trader King — Powered by Personal Quant OS  
**Repository:** rudraksha127/Finance-Ai  
**Documentation owner:** Product and Architecture  
**Baseline date:** 2026-11-29  
**Status:** Programme initiated; documents are delivered and maintained in controlled, reviewable batches.

---

## Purpose

This directory is the documentation control centre for evolving the existing Finance-Ai repository into Trader King with Personal Quant OS capabilities.

The work is an extension of the current platform—not a rewrite. Existing Python research workflows, Next.js and NestJS application modules, shared contracts, persistence boundaries, research artifacts and documented engineering standards are to be preserved unless a reviewed Architecture Decision Record (ADR) approves a change.

Documentation must distinguish four states:

- **Implemented:** evidenced in source code and supported by tests or a recorded verification.
- **Partially implemented:** code exists, but coverage, integration or production readiness is incomplete.
- **Planned:** an approved product requirement or target design that has not yet been implemented.
- **Blocked / conditional:** depends on vendor access, data rights, regulatory approval, account permissions, infrastructure or further research.

A page, mockup, interface, provider documentation page or architecture diagram does not by itself prove that an integration or capability is implemented.

## Documentation principles

1. Repository evidence takes precedence over assumptions and previous product descriptions.
2. External claims must cite dated primary sources where possible.
3. Regulatory and provider requirements must be checked again before production release.
4. Product scope, technical design, implementation state and acceptance evidence must remain separate.
5. No numerical model-performance claim without reproducible out-of-sample evidence.
6. Every feature must have an owner, contract, dependencies, failure behaviour and acceptance criteria.
7. Existing behavior must have regression coverage before structural refactoring.
8. Avoid speculative microservices and duplicate authoritative registries, stores or monitoring systems.
9. Preserve the agreed D0 → D1 → D2 → D3 → D4 dependency order for MPFM workstreams.
10. Record unresolved questions as explicit decisions or blockers rather than silently filling gaps.

## Documentation map

| Document | Responsibility | Status |
|---|---|---|
| [Master Product Charter](MASTER_PRODUCT_CHARTER.md) | Product vision, goals, users, scope, capabilities, product modes and success measures | Initial baseline |
| [Target Architecture](TARGET_ARCHITECTURE.md) | Modular monolith, domain boundaries, extension layers, data paths and control planes | Initial target design |
| [Research & Regulatory Baseline](RESEARCH_AND_REGULATORY_BASELINE.md) | Dated findings on retail algo rules, provider APIs, market-data rights and open dependencies | Initial research baseline |
| [Capability Register](CAPABILITY_REGISTER.md) | Requirement inventory with origin, status, dependencies, acceptance evidence and tests | Initial baseline; full audit pending |
| [Repository Baseline Audit](REPOSITORY_BASELINE_AUDIT.md) | Current route/API/schema/test inventory, code-level risks and remediation order | Initial static audit; runtime verification pending |
| [Security Threat Model](SECURITY_THREAT_MODEL.md) | Trust boundaries, STRIDE analysis, source-derived security findings, agent security controls and release gates | Initial source-derived model; runtime testing pending |
| [API Endpoint Audit](API_ENDPOINT_AUDIT.md) | All 100 REST handlers, access boundaries, runtime validation, service/persistence behavior and API remediation backlog | Initial static endpoint audit; contract tests pending |
| [Data Architecture & Governance](DATA_ARCHITECTURE_AND_GOVERNANCE.md) | Canonical identities, temporal contracts, provenance, entitlements, storage, research lineage, retention and DataOps | Initial target specification; vendor contracts and implementation pending |
| Functional Requirements Specification | Detailed functional behavior and acceptance criteria per module | To be authored |
| Data Architecture & Governance | Canonical market events, instrument identity, point-in-time data, lineage, retention and entitlements | Initial target specification delivered; provider and implementation decisions open |
| Market Data Provider Specification | Source capability matrix, adapter contracts, provider evaluation and data-rights gates | To be authored |
| Broker Integration Specification | Broker/account adapters, authentication, order lifecycle, rate limits and reconciliation | To be authored |
| Quant Research & MPFM Specification | Research hypotheses, financial state, model families, ensembles and evidence standards | To be authored |
| Strategy & Backtesting Specification | Strategy contracts, simulation semantics, cost model, walk-forward and robustness testing | To be authored |
| Portfolio & Risk Specification | Portfolio state, limits, sizing, exposure, stress and independent risk decisions | To be authored |
| Personal Quant OS Agent Specification | Executive roles, specialist roles, tools, memory, evidence and evaluations | To be authored |
| Workflow & Approval Specification | Durable workflows, clarifications, approvals, retries and recovery | To be authored |
| API & Event Contract Catalogue | Versioned REST, WebSocket, domain event and Python bridge contracts | To be authored |
| Database & Persistence Specification | Prisma schema, tenant boundaries, migrations and research artifact linkage | To be authored |
| UI/UX Product Specification | Information architecture, screen inventory, workspace system and interaction states | To be authored |
| Security & Threat Model | Identity, secrets, tenant isolation, agent safety, application and infrastructure threats | Initial source-derived version delivered; verification backlog open |
| Compliance & Operational Controls | Regulatory obligations, audit, approvals, retention and operational procedures | To be authored |
| DevOps & Deployment Runbook | Environments, CI/CD, secrets, observability, backups, recovery and release controls | To be authored |
| QA & Verification Strategy | Test pyramid, test data, market replay, failure injection, UAT and release gates | To be authored |
| Implementation Roadmap | Dependency-aware phases, milestones, resource assumptions and exit criteria | To be authored |
| Operations Handbook | Runbooks, incident response, support, reconciliation and disaster recovery | To be authored |
| ADR Index | Architecture decisions, supersession and rationale | Existing ADRs + future additions |

## Research workflow

Each material research topic must have:

- The exact question being investigated.
- Primary sources and access date.
- Source-derived facts.
- Analysis and implications for Trader King.
- Assumptions and uncertainties.
- Decisions required from the product owner.
- Implementation consequences.
- A verification or review date.

Preferred source hierarchy:

1. SEBI, recognised exchanges, government and statutory bodies.
2. Official broker, data-provider and technology documentation.
3. Peer-reviewed papers and reputable standards bodies.
4. Vendor technical blogs and engineering case studies.
5. Community discussions only as leads to investigate, not as legal or contractual authority.

## Review and change control

- Product scope changes update the Master Product Charter and Capability Register.
- Architecture changes require an ADR.
- Provider capability or entitlement changes update the relevant integration register.
- Regulatory changes update the Research & Regulatory Baseline and affected requirements.
- Implemented status changes require source references and test evidence.
- Documents must record a baseline date and identify stale external facts.

## Existing authoritative repository references

- [Accepted platform decision: ADR-0031](../adr/ADR-0031-trader-king-platform-stack.md)
- [Current research-engine status](../CURRENT_STATE.md)
- [Repository README](../../README.md)
- [Market data and broker integration research](../research/MARKET_DATA_AND_BROKER_INTEGRATION.md)
- [MPFM trading-system design](../research/FINANCE_AI_TRADING_SYSTEM_DESIGN.md)
- [MPFM autonomous multi-agent blueprint](../research/MPFM_AUTONOMOUS_MULTI_AGENT_EXECUTION_BLUEPRINT.md)
- [MPFM development backlog](../research/DEVELOPMENT_BACKLOG.md)
- [Research UI/UX blueprint](../UI_UX_BLUEPRINT.md)

---

**Programme rule:** This documentation set is a living engineering control system. It must describe what exists, what is intended, why decisions were made, what remains blocked and how completion will be verified.
