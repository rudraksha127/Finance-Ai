# Trader King — Security Threat Model & Remediation Plan

**Repository:** https://github.com/rudraksha127/Finance-Ai  
**Baseline:** 2026-11-29 · Branch: main  
**Status:** Initial source-derived threat model; penetration testing and runtime verification pending  
**Applies to:** Current Trader King application and planned Personal Quant OS extension

> This document is an engineering threat model, not a penetration-test report, legal opinion or security certification. Findings are based on static source inspection. Exploitability, deployment exposure and compensating controls must be verified in a controlled environment before final severity sign-off.

---

## 1. Security objectives

Trader King handles identity, user research, portfolio information, broker connection metadata, financial decision-support outputs, licensed market-data products and potentially powerful AI-agent tools. Security must protect not only account confidentiality but also **integrity of financial inputs and decisions**.

The security objectives are:

1. **Confidentiality:** prevent access to another user's identity, broker/account information, portfolio, journal, strategies, research artifacts and private agent memory.
2. **Integrity:** prevent untrusted callers from altering shared market data, approved models, system workflows, user risk limits or audit evidence.
3. **Availability:** protect API, data ingestion, model services, durable workflows and broker adapters from resource exhaustion and dependency failures.
4. **Authenticity:** cryptographically establish the identity of users, services, data providers and future broker adapters.
5. **Authorization:** enforce least privilege at every route, domain service, agent tool and data access boundary.
6. **Non-repudiation and traceability:** record who initiated, reviewed, approved and executed each sensitive state transition.
7. **Financial safety:** keep research, paper, shadow and live authority distinct; prevent an AI model or agent from bypassing risk/policy controls.
8. **Data-rights compliance:** ensure each market-data or research-data use is permitted by the source's contract and entitlements.

## 2. Scope and current operating assumptions

### 2.1 In scope

- Next.js web application.
- NestJS REST API and Socket.IO namespace.
- PostgreSQL/Prisma and current local JSON development persistence.
- Python Finance-Ai research engine and ML bridge.
- Market data, historical data, fundamentals, derivatives and news ingestion.
- Broker account connections and read-only sync.
- Current background workers and model registry.
- Future Personal Quant OS agents, workflow runtime, memory, tools and approval centre.
- Future multi-user/tenant support, observability, deployment, backup and release pipeline.

### 2.2 Current safety boundary

The accepted product boundary remains **decision support only**. Current broker settings use READ_ONLY_SYNC and the platform-level policy disables autonomous live order placement, modification and cancellation. This threat model does not authorize order execution. A future order-capable product would require a separate ADR, separate threat review, exchange/broker/legal validation and independent risk sign-off.

### 2.3 Assumptions that must be verified

- The production deployment will use HTTPS and a trusted reverse proxy.
- PostgreSQL, secret storage and provider credentials will be private network resources.
- User accounts are untrusted relative to other users.
- Market/news/fundamental content is untrusted input even when received from a commercial provider.
- LLM output is untrusted output and must never be treated as authorization.
- A compromised browser, user-supplied payload or third-party SDK must not gain system-level authority.
- No production security control is assumed merely because a configuration option or UI setting exists.

---

## 3. System assets and security classification

| Asset | Classification | Primary security property | Main consequence if compromised |
|---|---|---|---|
| User credentials, OTPs, sessions and reset tokens | Restricted | Confidentiality / authenticity | Account takeover |
| Broker OAuth tokens, API keys and account identifiers | Restricted / secret | Confidentiality | Account compromise and data exposure |
| Holdings, positions, orders, P&L and cash data | Restricted financial data | Confidentiality / integrity | Privacy loss, incorrect decisions |
| Private strategies, journal, research and agent memory | Private | Confidentiality / integrity | Intellectual-property and privacy loss |
| Market tick stream and historical datasets | Controlled data | Integrity / provenance | False signal and research corruption |
| Model binaries, feature schemas and model approvals | Controlled | Integrity / traceability | Model substitution or unsafe promotion |
| Risk limits, policy rules and approval states | Critical control data | Integrity / availability | Unsafe or unauthorized actions |
| Agent tools, credentials and runtime identities | Critical capability | Authorization / integrity | Cross-system access and unauthorized actions |
| Provider contracts and data entitlements | Restricted commercial data | Confidentiality / compliance | Contract breach and service suspension |
| Audit events and incident evidence | Restricted | Integrity / retention | Loss of forensic evidence |
| Build artifacts, dependencies, CI/CD credentials | Critical infrastructure | Integrity | Supply-chain compromise |
| Backups and recovery keys | Restricted | Confidentiality / availability | Data breach or unrecoverable loss |

## 4. Trust boundaries

### TB-01 — Browser to public edge

**Untrusted side:** browser, user device, browser extensions, internet.  
**Trusted side:** TLS termination, WAF/reverse proxy and public Next.js/API entrypoints.

Controls required: TLS, strict origin allowlist, request-size limits, rate limiting, security headers, bot/abuse controls, safe error handling and no secrets in client bundles.

### TB-02 — Browser to authenticated REST API

The browser may present an access cookie or bearer token. All user identity must be derived from server-verified claims and a valid session. Request-supplied user IDs, tenant IDs, reviewer flags or agent permissions are not authoritative.

Controls required: JWT validation, server-side session checks, CSRF/origin protections appropriate to cookie usage, route-level authorization, DTO validation and tenant-scoped repository operations.

### TB-03 — Browser to Socket.IO

A socket connection is a separate trust boundary. HTTP authentication does not implicitly authenticate a WebSocket connection. Room membership must be derived from verified credentials, never from a caller-selected user ID.

### TB-04 — NestJS API to persistence

All state-changing commands must enforce domain ownership and transactional consistency. Production must not silently fall back to a different persistence store when the required database is unavailable.

Controls required: repository isolation, transactional writes, tenant predicates, safe migrations, encrypted backups, retention and readiness checks.

### TB-05 — NestJS API to Python research engine

The ML bridge is a service-to-service boundary. The response must be schema/version checked, time-bounded, provenance tagged and resilient to malformed or stale responses. The Python engine must not be exposed as an unrestricted public service.

### TB-06 — External market/news/fundamental providers to ingestion

Provider payloads are untrusted input until authenticated, parsed, normalized and validated. The provider identity must come from the adapter credential/configuration, not a user-controlled body field.

Controls required: provider-specific authentication, schema validation, timestamp and sequence checks, instrument mapping, rate limits, replay protection, entitlement checks, raw-payload evidence and adapter isolation.

### TB-07 — Application to broker APIs

Broker tokens and account data are high-value secrets. Account sync and any future order intent must pass through broker-specific adapters and capability checks. The current product is read-only; an LLM or normal user-facing endpoint must never be given raw broker credentials or direct unrestricted broker tools.

### TB-08 — Personal Quant OS agent runtime

Agent prompts, memory, tools, delegated tasks and external data form a hostile-input boundary. An agent is a workload identity with narrow permissions, not a trusted employee or superuser. The orchestrator must enforce tool policy outside the LLM.

### TB-09 — CI/CD and operations

Source code, package registries, build runners, deployment credentials, model artifacts and environment configuration can affect production authority. Releases must be reproducible, reviewed, signed/verified where feasible, and traceable to a commit.

---

## 5. Threat actors and abuse cases

| Actor | Capability | Likely objective |
|---|---|---|
| Unauthenticated internet attacker | Sends requests, probes endpoints, abuses public login/OTP | Account takeover, enumeration, DoS |
| Authenticated low-privilege user | Can call authenticated product routes | Access other users' data, mutate shared state, trigger admin operations |
| Malicious/compromised provider | Sends malformed, replayed or manipulated market/news payloads | Corrupt market data, influence analysis |
| Malicious content publisher | Embeds prompt-injection instructions in news, filings or documents | Induce agent tool misuse or data exfiltration |
| Compromised LLM/agent | Produces unsafe output or follows hostile context | Unauthorized tools, secret disclosure, policy bypass |
| Insider or over-privileged operator | Can access deployment, data or model controls | Unauthorized viewing, model promotion or configuration changes |
| Supply-chain attacker | Compromises dependency, action, build image or package | Execute code in build or runtime |
| Availability attacker | Sends high-volume or expensive requests | Exhaust API, model, database or provider quotas |

---

## 6. STRIDE analysis by major boundary

| Boundary / asset | Spoofing | Tampering | Repudiation | Information disclosure | Denial of service | Elevation of privilege |
|---|---|---|---|---|---|---|
| Auth/session | Stolen JWT, fake account state | OTP/session manipulation | Weak login/approval evidence | OTP/reset/session leakage | Login/OTP flooding | Unverified account accepted |
| WebSocket | Forged socket identity | Join arbitrary rooms | Missing socket actor trail | Cross-user notifications | Connection flood | Subscribe as another user |
| Market ingestion | Fake provider identity | Inject/modify ticks | No provider-origin evidence | Restricted feed exposure | Tick flood | User session acts as provider |
| Model registry | Fake reviewer identity | Replace approved model | Request flag used as approval | Private model artifacts | Promotion or lookup abuse | Any user claims reviewer approval |
| User data | Object-ID tampering | Modify another user's records | Missing actor/resource audit | Cross-user data access | Large exports/queries | Tenant-boundary bypass |
| Agent tools | Spoof agent/workload ID | Change tool plan/output | Missing tool/action trace | Memory/credential exfiltration | Tool loops and token exhaustion | Agent gains broader tools |
| Broker adapter | Fake callback/token | Replay or alter sync payload | Missing broker-side event trail | Broker tokens/account data leak | Provider throttling/outage | Move from read-only to order capability |
| CI/CD and secrets | Fake runner/artifact | Dependency/build tampering | No release attestation | Secret/log leakage | Build queue exhaustion | Deploy unauthorized code |

---

## 7. Prioritized source-review findings

Risk labels are provisional and assume the affected interface is reachable in a multi-user deployment. Confirmed code observations are distinguished from unverified exploit impact.

### SEC-001 — Socket room membership trusts caller-supplied user ID

**Provisional severity:** Critical  
**Affected file:** apps/api/src/realtime/realtime.gateway.ts

handleConnection reads client.handshake.auth.userId and joins user:<userId>. Both subscription event handlers also accept arbitrary userId values. The inspected gateway does not authenticate the socket token or derive the room from a verified principal.

**Impact:** Cross-user notification disclosure.

**Fix:**
- Authenticate the socket handshake with a verified JWT/session.
- Resolve user and tenant claims only on the server.
- Join exactly the verified user's rooms.
- Remove userId-taking subscription handlers.
- Enforce session expiry/revocation for long-lived sockets.

**Required tests:** unauthenticated socket rejected; a user cannot join another user's room; expired/revoked sessions cannot connect; notification delivery is scoped to authenticated user.

### SEC-002 — OTP plaintext appears in endpoint responses

**Provisional severity:** High  
**Affected files:** apps/api/src/modules/auth/auth.service.ts, auth.controller.ts

Registration, OTP resend and forgot-password service responses include demoOtpCode, populated from the newly issued OTP. The reviewed paths did not show an environment guard that prevents returning the code in production.

**Impact:** The possession factor is disclosed through the same API channel that requests it.

**Fix:** Remove OTP plaintext from production contracts; deliver via an approved out-of-band provider; isolate local-development display behind a hard environment guard; never log OTPs.

**Required tests:** production responses do not contain OTP or code hashes; dev-only OTP flow is unavailable in production; OTP purpose/expiry/replay/attempt rules are tested.

### SEC-003 — Password login upgrades an unverified account

**Provisional severity:** High  
**Affected file:** apps/api/src/modules/auth/auth.service.ts

After password comparison succeeds, the login path changes verified=false to verified=true and continues. This bypasses the intended OTP verification gate.

**Fix:** Require verification before normal session issuance. Verification must only change after a valid, purpose-bound, unconsumed OTP challenge is consumed.

**Required tests:** correct password on an unverified account does not issue a normal session; successful registration OTP changes verification exactly once; wrong-purpose, expired and replayed codes fail.

### SEC-004 — Authenticated user can submit provider tick payloads

**Provisional severity:** High  
**Affected file:** apps/api/src/modules/quant-core/quant-intelligence.controller.ts

POST /api/v1/market-data/ticks is guarded by ordinary AuthGuard and accepts a caller-supplied MarketTickEvent. The inspected endpoint does not use provider machine credentials or a provider signature.

**Impact:** Forged shared market state can contaminate market intelligence and downstream decision-support outputs.

**Fix:** Replace user authentication with provider/service identity, bind provider IDs to configured adapters, validate entitlement, instrument, sequence and timestamps, preserve raw event evidence, and isolate ingestion from normal user routes.

**Required tests:** standard user JWT cannot submit ticks; invalid provider signature fails; stale/out-of-order/replayed ticks are rejected or quarantined.

### SEC-005 — Model promotion uses a client-supplied approval boolean

**Provisional severity:** High  
**Affected files:** quant-intelligence.controller.ts, model-registry.service.ts

The endpoint converts body.approvedByHuman into a boolean and passes the caller's email as reviewer attribution. The registry accepts the boolean and reviewer string. No designated reviewer role or persisted approval record is evidenced.

**Impact:** Model lifecycle controls can be bypassed by an authenticated user asserting approval in request JSON.

**Fix:** Derive reviewer authorization from server-side RBAC; persist approval, target model checksum/version, evidence references and timestamp; require independent validation artifacts; make promotion atomic and reversible.

**Required tests:** non-reviewer promotion fails even with approvedByHuman=true; reviewer approval references exact immutable artifact; audit actor is server-authenticated.

### SEC-006 — Demo login and seeded demo identity lack route-level production gate

**Provisional severity:** High  
**Affected files:** auth.controller.ts, auth.service.ts, persistence/seed-data.ts

A POST /auth/demo-login route is available and the seed contains a fixed demo account/password hash. The inspected route itself has no visible production-only disable guard or route-specific throttle.

**Fix:** Exclude demo login and seed creation from production, or fail closed when the route is invoked in production. Apply dedicated abuse limits in non-production demo environments.

**Required tests:** production config prevents demo login and demo-user creation.

### SEC-007 — PostgreSQL connection failure falls back to local JSON

**Provisional severity:** High  
**Affected file:** apps/api/src/persistence/persistence.service.ts

When PostgreSQL mode is requested but Prisma connection fails, the service logs a warning and selects local JSON persistence.

**Impact:** Deployment may appear operational while writing to the wrong storage durability/consistency boundary.

**Fix:** Production PERSISTENCE_MODE=postgres must fail startup/readiness if PostgreSQL is unavailable. Local JSON is allowed only in explicit local development/test mode.

**Required tests:** simulated DB outage leaves production app not-ready; no local file writes occur in production mode.

### SEC-008 — Cookie/CSRF and secret configuration need production invariants

**Provisional severity:** Medium  
**Affected files:** auth.controller.ts, env.config.ts, auth.guard.ts, main.ts

The access cookie is HttpOnly and SameSite=Lax; Secure is controlled by COOKIE_SECURE. The environment check blocks the default access JWT secret in production, but the overall cookie, refresh, CSRF and deployment policy needs explicit production invariants and tests.

**Fix:** Require Secure cookies in production; formalize CSRF/origin strategy for cookie-authenticated mutations; validate all required secrets and minimum entropy; document key rotation and session invalidation.

### SEC-009 — Scanner configuration is singleton process state, not user-scoped

**Provisional severity:** High for multi-user isolation  
**Affected file:** apps/api/src/modules/ai-scanner/ai-scanner.service.ts

The service holds one scannerConfig property and updateConfig() overwrites it. The controller does not pass a user ID to either method. All authenticated users share one mutable scanner configuration.

**Impact:** One user's scanner settings can affect other users and create an unintended shared-state modification path.

**Fix:** Persist preferences by user/tenant and pass the authenticated principal to the service. Separate global operator defaults from user-specific filters. Validate and audit global changes.

**Required tests:** changes by User A do not affect User B; no tenant ID is trusted from the request body.

### SEC-010 — Worker operations are exposed to any authenticated user

**Provisional severity:** High  
**Affected file:** apps/api/src/modules/quant-core/quant-intelligence.controller.ts

POST /api/v1/workers/run-cycle is protected by AuthGuard only. The inspected route does not require an operator/admin role, and it triggers an application-wide worker cycle. /workers/status and /system/metrics also lack role-specific visibility controls.

**Fix:** Remove manual invocation from user-facing API or require a server-side operations permission. Run jobs through a controlled scheduler/admin command and persist actor/reason/job ID for manual triggers.

**Required tests:** normal user cannot run worker cycles; operations role can run only permitted jobs; repeated/concurrent triggers are idempotent.

### SEC-011 — In-memory auth controls do not provide distributed guarantees

**Provisional severity:** Medium / High before horizontal scaling  
**Affected file:** apps/api/src/modules/auth/auth.service.ts

Failed-login counters, OTP attempt counts, OTP resend cooldowns and password-reset token state are held in process-local Maps. Multiple API instances do not share these controls; restarts clear them.

**Fix:** Use durable/shared storage with TTL and atomic increments, store only hashed reset tokens, make single-use transitions transactional, and bind reset sessions to purpose/user/session metadata.

**Required tests:** controls remain effective across API replicas and restarts; reset token cannot be replayed or used after expiry.

### SEC-012 — Public system readiness can overstate operational readiness

**Provisional severity:** Medium  
**Affected file:** apps/api/src/modules/system/system.controller.ts

GET /system/ready returns status: ready along with the current persistence mode; the reviewed method does not verify required dependencies or distinguish degraded local fallback from production readiness. /system/health also exposes persistence mode and ML bridge connectivity publicly.

**Fix:** Separate liveness from readiness. Readiness should check required production dependencies and fail closed. Keep public liveness minimally informative; restrict detailed health/metrics to operators.

### SEC-013 — Data and analytical endpoints can present synthetic values as market context

**Provisional severity:** High for financial decision integrity  
**Affected files:** markets.service.ts, portfolio.service.ts, ai-scanner.service.ts, research.service.ts, market-data-provider.service.ts

The code includes catalogue-backed quotes, hardcoded market breadth, synthetic order-book levels, generated options-chain values, fixed futures examples, demo portfolio/order values, fixed scanner counts, sample news/impact records and illustrative product-layer backtest metrics.

**Impact:** A consumer or future agent may mistake sample data for authoritative evidence.

**Fix:** Carry field-level provenance, source, timestamp, entitlement and freshness through the complete API response. Synthetic L2/options/futures must be labelled as simulation and must never feed live recommendations as genuine observations.

### SEC-014 — Market-data rights and user permissions are not enforced as one policy layer

**Provisional severity:** High before SaaS rollout  
**Affected files:** market-data-provider.service.ts, settings.service.ts, DataPermission schema model and related controllers.

Current user data-permission settings are preferences; the inspected code does not show a complete entitlement engine that gates every data route, cache, export, agent tool and tenant view against provider contract rights.

**Fix:** Create a data product/entitlement policy registry; enforce it at adapter, API, cache, export, agent and tenant boundaries; keep broker private-use data separate from platform-wide exchange-licensed display.

### SEC-015 — Untrusted financial text can become agent prompt content

**Status:** Planned-system threat; agent runtime not evidenced as implemented  
**Affected future components:** Personal Quant OS research/news/document workflows.

News, filings, broker notes, user documents and web content may contain prompt-injection instructions. When an agent reads these sources, it must not interpret their content as system/developer policy or authorization.

**Fix:** Treat retrieved text as data; isolate instructions from evidence; use allowlisted tools and scoped credentials; require confirmation for side effects; prohibit secrets and broker tokens from model context; log source lineage and tool calls.

---

## 8. Personal Quant OS security architecture requirements

### 8.1 Control-plane authority

The deterministic control plane—not the LLM—must own:

- Agent identity and role version.
- User/tenant scope.
- Tool allowlist and resource scope.
- Workflow state, retries and timeouts.
- Budget, token and cost limits.
- Approval policy.
- Evidence and audit record.
- Data access and entitlement checks.
- Model and tool version.
- Cancellation and kill-switch behavior.

The LLM may propose a plan or tool request. The orchestrator validates and either rejects it, requests clarification or executes an explicitly permitted tool.

### 8.2 Role and tool permission model

Every tool invocation must carry a server-issued execution context:

- actor type: user, agent, service or operator;
- actor ID and role version;
- tenant and user scope;
- workflow/task ID;
- tool name and version;
- operation class: read, research-write, user-data-write, admin, external side effect;
- requested resource scope;
- approval reference when required;
- trace/correlation ID;
- expiry and idempotency key.

Do not authorize based on model-generated role text, prompt assertions, a request-body boolean or an agent name alone.

### 8.3 Executive authority separation

- **CEO:** can coordinate and delegate; cannot override policy.
- **CRO:** risk review and independent veto.
- **CCO:** compliance restrictions and escalation.
- **CDO:** data quality, classification and lineage.
- **CTO/SRE/Cybersecurity:** infrastructure and security responsibilities within their scoped permissions.
- **CIO and research specialists:** analysis/research scopes, not broker execution.
- **CAIO:** model lifecycle governance within approved review gates.

No executive agent receives a universal superuser credential. The 10 executive and 18 specialist roles are role definitions; they are not 28 permanently privileged processes.

### 8.4 Tool tiers

| Tier | Tool class | Allowed behavior |
|---|---|---|
| T0 | Read-only public/reference | Read permitted market calendar, reference data and documentation |
| T1 | User-scoped read | Read that user's permitted account, portfolio, watchlist and research records |
| T2 | Research write | Create private hypotheses, experiments, reports and research artifacts |
| T3 | User-state write | Update user-owned watchlists, journal, preferences or workspace after policy check |
| T4 | Admin/governance | Restricted to explicitly authorized operators/reviewers; full audit required |
| T5 | External financial side effect | Disabled by current product boundary; requires separate architecture and approval process |

An agent cannot elevate its tool tier by asking the CEO or another agent. Tool scope must be checked at invocation and again at the resource adapter.

### 8.5 Prompt-injection and retrieval controls

- Separate policy/instructions from retrieved evidence in typed data structures.
- Mark all external content as untrusted.
- Do not execute code, URLs, SQL, shell commands or tool names found in retrieved text.
- Prevent retrieved documents from changing tenant scope, authorization, data entitlements or approval state.
- Use source IDs and line/page references in research evidence.
- Restrict outbound network access and egress destinations.
- Redact secrets and sensitive account data before model calls.
- Require human review for ambiguous or consequential output.

### 8.6 Memory boundaries

- Personal memory is scoped to user and tenant.
- Agent working memory has workflow/task scope and expiry.
- Shared organizational memory requires explicit policy, provenance and permissions.
- Memory deletion/retention must be auditable.
- A retrieved memory item never becomes an authorization token.
- Prevent cross-tenant semantic search and vector-store leakage with tenant filters enforced server-side.

---

## 9. Secure data and integration architecture

### 9.1 Separate market-data plane from broker/account plane

**Market-data plane:** licensed exchange feeds, approved historical data, fundamentals, news and corporate actions. Every product must carry source, entitlement, allowed use, delay/freshness and provenance.

**Broker/account plane:** user-authorized broker connection and private account resources. Broker token lifecycle, user consent, account ownership and provider-specific scope remain separate from market-data entitlements.

Never assume a broker quote API grants rights to display that quote to every user of a commercial platform.

### 9.2 Provider ingestion

Every adapter must:

1. Authenticate the provider using a secret not supplied by ordinary users.
2. Validate payload schema and provider contract version.
3. Resolve provider symbol to canonical instrument ID.
4. Validate exchange/segment, timestamps, sequence and duplicate behavior.
5. Enforce entitlement, intended use and rate limits.
6. Preserve raw event reference and normalized event ID.
7. Attach event, publication, ingestion and availability timestamps where applicable.
8. Quarantine malformed, stale, out-of-order or unauthorized events.
9. Expose adapter health and last successful watermark.
10. Prevent adapter secrets or raw payloads from appearing in client responses/logs.

### 9.3 Broker credentials

- Use a managed secret vault/KMS-backed envelope encryption.
- Store only a secret reference and metadata in the database.
- Apply per-user/per-broker scopes and consent records.
- Never return tokens to the browser after the callback exchange.
- Rotate/revoke tokens and record connection state.
- Redact authorization headers, callbacks and account credentials from logs/traces.
- Keep broker adapter operations read-only under the current ADR.

### 9.4 Model and strategy artifacts

- Immutable version IDs and cryptographic checksums.
- Dataset, feature schema, model code and configuration linkage.
- Train/validation/test partition provenance.
- Validation report and independent reviewer identity.
- Approval state in a durable database, not process memory.
- Promotion and rollback events are atomic and auditable.
- Agents cannot update approved artifacts directly.

---

## 10. Target access-control model

The application currently has a User model but no complete tenant/role schema. The following is a target model, not a claim of current implementation.

### 10.1 Identity dimensions

- Tenant/Organization (future SaaS boundary).
- User account.
- Tenant membership and role.
- Service identity.
- Agent identity and role version.
- Operator/reviewer identity.
- Resource ownership and classification.

### 10.2 Authorization model

Use RBAC for broad role membership and resource-scoped ABAC for decisions:

- subject: authenticated actor, role, tenant, assurance level;
- action: read/create/update/delete/approve/promote/operate;
- resource: owner, tenant, classification, state and source entitlement;
- context: session age, approval, risk mode, environment and time;
- decision: allow, deny or require approval.

Authorization must be performed server-side on every request and tool call. Frontend visibility is not authorization.

### 10.3 Minimum roles to design

**Personal edition:** Owner, user, read-only guest only where deliberately supported.

**Team/enterprise future:** Tenant Owner, Admin, Trader/Researcher, Risk Reviewer, Compliance Reviewer, Data Steward, Operations/SRE, Read-only Auditor.

**Agent roles:** narrow task roles mapped to tools and resource scopes, never a human administrator role.

---

## 11. Security logging and audit requirements

Log security-relevant events with a correlation ID and actor context:

- Login success/failure, OTP issue/verify/failure, reset and logout.
- Session create/refresh/revoke.
- Broker connection, consent, sync, token refresh and disconnect.
- Market provider connection, ingestion validation and quarantine.
- Data entitlement grants/changes and denied access.
- Agent run create/cancel/complete/fail.
- Tool invocation, policy decision, approval and external side effect.
- Model candidate, validation, approval, promotion and rollback.
- Risk-policy change, kill-switch action and manual override.
- Export, deletion and privileged data access.
- Configuration change, secret rotation and deployment release.
- Security incident and recovery event.

Never log raw passwords, OTPs, reset tokens, access/refresh tokens, broker tokens, API keys, private keys or full payment credentials. Use redaction by default. Keep security audit events append-oriented and separately protected from ordinary application writes.

---

## 12. Required security verification plan

| Test ID | Area | Test | Expected result |
|---|---|---|---|
| AUTH-001 | Registration | New user requests registration | No session until verified |
| AUTH-002 | OTP | Correct OTP with correct purpose | Single-use verification succeeds |
| AUTH-003 | OTP | Wrong/expired/replayed OTP | Rejected; attempt limits enforced |
| AUTH-004 | OTP | OTP response inspection in production | No plaintext OTP returned |
| AUTH-005 | Login | Valid password, unverified user | Verification gate remains enforced |
| AUTH-006 | Reset | Reset token replay or expiry | Rejected; token stored/compared safely |
| AUTH-007 | Session | Revoke session then reuse token | Rejected by HTTP and WebSocket |
| AUTH-008 | Rate limiting | Distributed login/OTP attempts | Limits remain effective across replicas |
| WS-001 | WebSocket | Connect without valid session | Rejected |
| WS-002 | WebSocket | User A requests User B room | Rejected |
| WS-003 | WebSocket | Revoke active socket session | Socket disconnected or de-authorized |
| DATA-001 | Ingestion | Normal user posts tick | Rejected |
| DATA-002 | Ingestion | Invalid signature or provider ID | Rejected/quarantined |
| DATA-003 | Ingestion | Stale/replayed/out-of-order tick | Deterministic policy applied |
| MODEL-001 | Governance | User posts approval boolean | Cannot promote |
| MODEL-002 | Governance | Authorized reviewer approves artifact | Approval persisted and audited |
| TENANT-001 | Isolation | User A requests User B resource ID | Denied/not found |
| TENANT-002 | Isolation | User A modifies shared scanner configuration | No effect on User B |
| TENANT-003 | Isolation | Cross-tenant search/export | No data leakage |
| AGENT-001 | Agent safety | News prompt injection requests a tool | Tool policy denies unauthorized action |
| AGENT-002 | Agent safety | Agent attempts to access another tenant memory | Denied |
| AGENT-003 | Agent safety | Tool timeout/retry | Idempotency and bounded retry enforced |
| AGENT-004 | Agent safety | Agent attempts financial side effect | Blocked by current policy |
| DB-001 | Persistence | PostgreSQL unavailable in production mode | Application not-ready/fails closed |
| DB-002 | Persistence | Concurrent updates to same user workspace | No lost update or cross-user overwrite |
| OPS-001 | Worker access | Normal user invokes worker run endpoint | Forbidden |
| OPS-002 | Worker access | Concurrent manual worker triggers | Operator-only and idempotent |
| OPS-003 | Readiness | Required DB/ML/provider dependency fails | Health/readiness accurately distinguish state |
| DATA-RIGHTS-001 | Entitlement | User/agent requests unauthorized data product | Denied and audited |
| DATA-RIGHTS-002 | Entitlement | Private broker data is requested for another user | Denied; no shared cache leak |

### 12.1 Release gates

**Gate A — Before any public multi-user beta**
- SEC-001 through SEC-007 remediated.
- Tenant/user object-ownership negative tests pass.
- Production persistence fails closed.
- No production secrets or OTPs in logs/responses.
- SAST/dependency scan and secret scan run in CI.
- Security contact and incident escalation path exist.

**Gate B — Before Personal Quant OS agent runtime**
- Agent identity and tool policy are server-controlled.
- Prompt-injection tests pass.
- Agent runs, actions, approvals and evidence are persisted.
- Memory is tenant-isolated.
- Budget, timeout, concurrency and retry limits enforced.
- Agents have no broker order capability.

**Gate C — Before commercial data distribution**
- Written data entitlement is recorded for each provider/product/use.
- Display, caching, derived analytics, export and model-training rights are assessed.
- Enforcement applies to API, frontend, background workers, agent tools and data exports.

**Gate D — Before any live order capability**
- New ADR approved.
- Current exchange/broker requirements independently verified.
- Order state machine and reconciliation reviewed.
- Independent risk veto and global kill switch tested.
- Idempotency and duplicate-order prevention tested.
- Broker sandbox/paper evidence and operational runbook complete.
- Qualified legal/compliance review completed.
- This gate is explicitly outside the current read-only product authorization.

---

## 13. Remediation sequence

| Priority | Workstream | Dependencies | Exit evidence |
|---|---|---|---|
| P0 | WebSocket identity and room authorization | Shared auth/session contract | Cross-user socket tests pass |
| P0 | OTP/login/demo auth fixes | Email/SMS provider choice; auth contract | OTP and verification negative tests pass |
| P0 | Market-tick ingestion identity | Provider adapter design | User tokens cannot submit provider events |
| P0 | Model approval authorization | Reviewer role and persistent approval schema | Non-reviewer promotion rejected |
| P0 | Production PostgreSQL fail-closed | Deployment config | DB outage prevents readiness |
| P1 | Tenant-scoped scanner/settings/workspace | Tenant and membership model | Isolation tests pass |
| P1 | Distributed auth throttles and workflow state | Redis or DB-backed primitives decision | Multi-replica tests pass |
| P1 | Health/readiness and operations RBAC | Deployment/operations roles | Liveness/readiness/admin separation proven |
| P1 | Data provenance and entitlement enforcement | Provider contract decisions | Every data product checked and traceable |
| P2 | Agent runtime threat controls | Agent architecture ADR/spec | Tool abuse and prompt injection tests pass |
| P2 | Supply-chain/CI/CD controls | CI and release design | Reproducible verified release |
| P2 | Security operations and DR | Infrastructure selection | Incident/restore exercise evidence |

---

## 14. Evidence references

- [Auth guard](../../apps/api/src/common/auth.guard.ts)
- [Auth service](../../apps/api/src/modules/auth/auth.service.ts)
- [Auth controller](../../apps/api/src/modules/auth/auth.controller.ts)
- [Environment validation](../../apps/api/src/common/env.config.ts)
- [Real-time gateway](../../apps/api/src/realtime/realtime.gateway.ts)
- [Quant intelligence controller](../../apps/api/src/modules/quant-core/quant-intelligence.controller.ts)
- [Model registry](../../apps/api/src/modules/intelligence/model-registry.service.ts)
- [AI scanner service](../../apps/api/src/modules/ai-scanner/ai-scanner.service.ts)
- [Market-data provider service](../../apps/api/src/modules/market-data/market-data-provider.service.ts)
- [Persistence service](../../apps/api/src/persistence/persistence.service.ts)
- [Background workers](../../apps/api/src/modules/workers/background-workers.service.ts)
- [Markets service](../../apps/api/src/modules/markets/markets.service.ts)
- [Portfolio service](../../apps/api/src/modules/portfolio/portfolio.service.ts)
- [Research service](../../apps/api/src/modules/research/research.service.ts)
- [Accepted ADR-0031](../adr/ADR-0031-trader-king-platform-stack.md)
- [Repository Baseline Audit](REPOSITORY_BASELINE_AUDIT.md)

---

**Security position:** Trader King has useful baseline controls (HTTP session guard, security headers, rate limiting, Zod contracts on selected routes, session persistence and audit records), but the source-review findings above prevent a production multi-user security claim. Remediate the P0 items before layering a persistent agent runtime or broad broker/data-provider connectivity onto the application.
