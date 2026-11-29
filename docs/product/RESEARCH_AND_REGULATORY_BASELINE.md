# Trader King — Research & Regulatory Baseline

**Research cut-off:** 2026-11-29  
**Jurisdictional starting point:** India (NSE, BSE and MCX), with global-market expansion evaluated separately  
**Status:** Initial source-backed technical and regulatory baseline; not legal advice and not a provider contract or entitlement approval.

---

## 1. Executive findings

The following findings materially affect product architecture and commercial feasibility:

1. **Retail API-based algorithmic trading has a defined Indian regulatory framework.** SEBI issued its retail algorithmic trading circular on 4 February 2025. NSE published implementation standards on 5 May 2025, with a subsequent SEBI timeline-extension circular dated 30 September 2025. Broker/exchange implementation and current applicability must be confirmed before enabling order automation.
2. **Static-IP and API-session controls affect deployment design.** NSE implementation standards describe static IP mapping to API keys and compulsory logout of API sessions before the next trading day.
3. **The 10 orders-per-second threshold is not a system-wide performance target.** The NSE standards describe an initial threshold of 10 orders per second per exchange/segment for the non-registration path; exceeding the threshold invokes registration requirements. Brokers and exchanges can apply additional controls.
4. **Auditability is a first-class requirement.** NSE standards describe algo-order tagging, traceability and availability of audit-trail data for at least five years for the covered trading systems.
5. **Broker API access does not equal commercial market-data rights.** Upstox's current API usage policy explicitly limits data from its APIs to the user's own private use and says its broker feed cannot be used to display market data to other users of a website/app/platform.
6. **NSE non-display data rights can be relevant to automated decision systems.** NSE's non-display policy defines non-display usage to include market data used in automated calculations or algorithms supporting trading decisions and related platform operations. The exact product use must be evaluated against the current agreement and tariff.
7. **Provider APIs differ materially.** WebSocket formats, subscription limits, historical depth, rate limits, data plans and endpoint versions vary. Adapters must be capability-driven; do not hard-code a single broker's behavior into the domain.
8. **The first product phase should remain research/decision-support and paper/shadow testing.** The accepted ADR-0031 expressly disables autonomous order execution. Any live order path requires a separate architecture decision and compliance review.

---

## 2. Indian retail algorithmic trading: source baseline

### 2.1 Primary source set

| Source | Date | What it establishes |
|---|---|---|
| SEBI circular: Safer participation of retail investors in Algorithmic trading | 2025-02-04 | Main framework and stakeholder responsibilities |
| NSE circular 471/2025, NSE/INVG/67858 | 2025-05-05 | Implementation standards annexure |
| SEBI circular SEBI/HO/MIRSD/MIRSD-PoD/P/CIR/2025/132 | 2025-09-30 | Extension of implementation timeline |
| NSE: Decision Support Tools / Algorithms trading | Current NSE information page | Exchange route and requirements for retail algo facility |
| Broker API documentation and policy | Continuously changing | Broker-specific authentication, orders, limits and implementation rules |

Official references:

- SEBI, 4 February 2025: https://www.sebi.gov.in/legal/circulars/feb-2025/safer-participation-of-retail-investors-in-algorithmic-trading_91614.html
- NSE, 5 May 2025 implementation standards: https://nsearchives.nseindia.com/content/circulars/INVG67858.pdf
- SEBI, 30 September 2025 extension: https://www.sebi.gov.in/legal/circulars/sep-2025/extension-of-timeline-for-implementation-of-sebi-circular-dated-february-04-2025-on-safer-participation-of-retail-investors-in-algorithmic-trading-_96979.html
- NSE decision-support/algo trading page: https://www.nseindia.com/static/trade/platform-services-non-neat-decision-support-tools-algorithm-trading

### 2.2 Relevant requirements visible in the NSE implementation standards

The 5 May 2025 NSE annexure describes, among other requirements:

| Topic | Source-derived requirement | Architecture consequence |
|---|---|---|
| API access | Client static IP address(es) are mapped to broker API keys | Broker adapter and deployment design must support registered IP configuration and verification |
| Redundancy | Primary and optional secondary static IPs are described | Connectivity failover needs an approved IP and broker procedure |
| API sessions | API sessions must be logged out before the next trading day | Session lifecycle and daily logout job must be explicit |
| Non-registered algo threshold | Initial threshold is not more than 10 orders per second per exchange/segment | Order throttling must be broker/server-aware; never use the threshold as a capacity target |
| Registered algorithms | Orders above the threshold require registration with the relevant exchange(s) | Algo registration metadata and change-management workflow may be required |
| Algo tagging | Algo orders below and above threshold are to be tagged with the exchange-provided identifier | Persist broker/exchange algo tags and correlate them to strategy versions |
| Risk management | Broker risk-management requirements apply | A deterministic pre-trade risk gate is required; broker RMS is not replaced |
| Audit trail | Audit records identify the actual user and user ID; records must be available for at least five years | Immutable, searchable order/decision audit with retention controls |
| Authentication and access | OAuth or exchange/SEBI-permitted authentication, 2FA and unique API/vendor keys with IP whitelisting are described | No shared/open API keys; credentials must be user/vendor-scoped |
| Hosting | The annexure states retail algorithms, including those from empanelled algo providers, are to be hosted on broker cloud servers | Hosting and vendor integration must be reviewed with the selected broker and counsel |

This is a technical requirements summary, not a legal applicability opinion. The exchange may update requirements, the broker may impose additional constraints, and exact obligations differ by participant role and implementation model. Obtain current written confirmation from each broker and qualified Indian securities counsel before production execution.

### 2.3 Required execution modes

Trader King must distinguish:

- **Research:** historical data, experiments, forecasts and decision support; no broker order submission.
- **Paper:** simulated order lifecycle with virtual capital and unmistakable simulated provenance.
- **Shadow:** compute and record decisions alongside observed market conditions without placing orders.
- **Live:** broker order placement only after separate approval, broker enablement, compliance review, risk control and operational acceptance.

The current accepted platform ADR-0031 is research/decision-support only and prohibits autonomous order-execution endpoints. This research baseline does not supersede that ADR.

---

## 3. Market-data licensing and non-display use

### 3.1 NSE non-display policy

NSE's official Paid Non-Display Data page links to its non-display policy and shows an update date of 24 April 2026.

The NSE non-display policy describes non-display usage as market data used in automated calculations or algorithms supporting trading decisions or platform operation. Its examples include algorithmic trading, automated order/quote generation, smart-order routing, portfolio valuation, risk management and related uses. It also discusses derived data used for internal analysis.

**Implication:** A product that consumes exchange data for automated model features, strategy decisions, portfolio valuation or risk analytics must not assume that a normal display-data permission covers every non-display use. The exact agreement, data product, user category and use case must be confirmed with NSE Data & Analytics or the authorised vendor.

Official references:

- NSE Paid Non-Display Data: https://www.nseindia.com/static/market-data/non-display-data
- NSE non-display policy PDF (linked from the page): https://nsearchives.nseindia.com/s3fs-public/inline-files/Non_Display.pdf
- NSE Data Sharing & Usage Policy: https://www.nseindia.com/static/market-data/data-sharing-usage-policy

### 3.2 Broker API market data is not a shared commercial feed

Upstox's API Usage Policy, retrieved for this research baseline, states that:

- Historical, intraday and live market data may be fetched for the user's own analysis within API limits.
- Local storage, backtesting and ML research are permitted for the user's own private use under its stated conditions.
- The data may not be shown to other users of the user's website, app or platform.
- Fetching data only to serve one's own end users, without order execution, is not permitted under the described API usage policy; the page directs such platforms to an exchange-authorised data vendor.
- The page also states that new Business API onboarding is on hold while the regulatory position for third-party platforms is clarified.

Official source: https://upstox.com/developer/api-documentation/api-usage-policy/

**Architecture consequence:** Maintain separate entitlement profiles for:
- A single user's private analysis.
- Internal non-display research and automated decisions.
- Display to a defined group of authorised users.
- Commercial multi-user display.
- Redistribution or onward delivery.
- Model training, derived-data creation and long-term storage.

Do not infer rights for one broker from another broker's terms. Do not infer that a personal API token can power a SaaS feed. A future multi-user product needs direct written entitlements and/or exchange-authorised market-data provider arrangements appropriate to each use.

---

## 4. Broker API research snapshot

Documentation was checked on 29 November 2026. Provider pages, limits, product tiers and terms can change. This matrix is an integration-planning snapshot, not evidence of an implemented connection or an active user permission.

### 4.1 Upstox

Official references:
- Market Data Feed V3: https://upstox.com/developer/api-documentation/v3/get-market-data-feed/
- Historical Candle Data V3: https://upstox.com/developer/api-documentation/v3/get-historical-candle-data/
- Rate limits: https://upstox.com/developer/api-documentation/rate-limiting/
- API usage policy: https://upstox.com/developer/api-documentation/api-usage-policy/

Documented points:
- Market Stream Feed V3 uses WebSocket and Protobuf payload decoding.
- Documentation describes up to two market-data connections per user on Standard, with more for an eligible Plus plan.
- LTPC subscription capacity is documented up to 5,000 instrument keys, subject to feed mode and plan.
- Historical V3 supports minute, hour, day, week and month units with interval and date-window limits.
- The API usage policy materially restricts serving its market data to third-party end users.

Integration requirements:
- Implement Protobuf decoding and reconnect/resubscription behavior.
- Model per-plan connection/subscription capability.
- Store API usage entitlement separately from technical connection health.
- Do not use this broker feed as the default shared data plane for a commercial multi-user platform without written rights.

### 4.2 DhanHQ

Official references:
- Live Market Feed: https://dhanhq.co/docs/v2/live-market-feed/
- Historical Data: https://dhanhq.co/docs/v2/historical-data/
- DhanHQ V2 API: https://dhanhq.co/docs/v2/

Documented points:
- Live feed uses WebSocket and tick-driven updates.
- Documentation describes up to five WebSocket connections per user and up to 5,000 instruments per connection.
- Feed responses are binary and require packet decoding.
- Subscription requests are JSON; documentation describes a maximum of 100 instruments in a single subscription message.

Integration requirements:
- Version the binary decoder and validate packet lengths/types.
- Handle subscription batching and connection quotas.
- Preserve provider timestamps and packet metadata.
- Treat connection count and instrument capacity as plan/account capabilities, not universal constants.

### 4.3 Zerodha Kite Connect

Official references:
- API documentation: https://kite.trade/docs/connect/v3/
- Historical candles: https://kite.trade/docs/connect/v3/historical/
- Exceptions and API rate limits: https://www.kite.trade/docs/connect/v3/exceptions/

Documented points:
- The API exposes market quotes, historical candles, orders, portfolio and related account functions.
- The exceptions page documents endpoint-specific rate limits, including quote, historical candle and order requests.
- Order and network exceptions have distinct meanings; a network timeout does not prove that an order was not accepted.

Integration requirements:
- Implement endpoint-specific token buckets rather than one global limiter.
- Reconcile order status after uncertain network outcomes before any retry.
- Keep account data access separate from a market-wide licensed feed.
- Re-verify current plans and limits before enabling an adapter.

### 4.4 Angel One SmartAPI

Official references:
- SmartAPI documentation: https://smartapi.angelone.in/docs
- WebSocket Streaming 2.0 response contract: https://smartapi.angelone.in/docs/ResponseStructure

Documented points:
- WebSocket Streaming 2.0 uses structured JSON requests and binary responses.
- The documentation describes up to three concurrent WebSocket connections per client code.
- Subscribe/unsubscribe behavior and feed packet formats are broker-specific.

Integration requirements:
- Implement and test the current binary response decoder.
- Validate connection lifecycle and reconnect behavior.
- Verify segment-level access, rate limits and account entitlements with the broker.

### 4.5 Groww Trade API

Official references:
- API documentation: https://groww.in/trade-api/docs/curl
- Historical Data documentation: https://groww.in/trade-api/docs/curl/historical-data

Documented points:
- The documentation exposes account, order, portfolio, live-data and historical-data API areas.
- The legacy historical candle range endpoint is explicitly marked deprecated; the newer historical-candle operation must be used for a current integration.
- Rate limits are grouped by API category in the documentation.

Integration requirements:
- Do not build against the deprecated historical endpoint.
- Maintain per-category rate-limit handling.
- Verify the currently supported exchange segments and instruments against the latest provider documentation and account configuration.

### 4.6 Broker selection conclusion

Initial priority candidates remain Zerodha, Upstox, Angel One and Groww. Dhan and FYERS remain candidates for subsequent adapter evaluation. A broker should not be integrated solely because its API exists.

Before selecting a production broker, complete:
- API product and account eligibility review.
- Authentication/token renewal and daily session lifecycle.
- Static IP and algo policy review.
- Instrument master and segment coverage.
- Historical/live data capability review.
- Order types, OMS states, rate limits and connection limits.
- Sandbox/paper test where provided.
- Error, retry and reconciliation tests.
- Contractual market-data use and retention review.
- Broker support and operational escalation path.

---

## 5. Data-source strategy

### 5.1 Separate data products

| Data product | Required evidence |
|---|---|
| Historical OHLCV | Instrument coverage, interval, date depth, corporate actions, timestamps and retention rights |
| Intraday candles | Session alignment, interval construction, missing bars and correction policy |
| Trades / ticks | Event IDs or sequence behavior, exchange/provider timestamps and storage rights |
| Quotes / depth | Depth levels, snapshot/update semantics, latency and non-display rights |
| Derivatives | Contract master, expiry, strike, OI, IV/Greeks definitions and historical availability |
| Fundamentals | Filing source, publication time, availability time, restatements and training rights |
| News / events | Licensed archive, source attribution, event timestamps and redistribution terms |
| Macro / cross-asset | Release calendar, revision history, units, publication time and timezone |
| Corporate actions | Effective dates, adjustment methodology and source lineage |

### 5.2 Provider procurement gates

For each candidate provider record:

1. Provider, product and legal contracting entity.
2. Exchange, market, segment, instrument and field coverage.
3. Real-time/delayed/historical classification.
4. Display, non-display, internal use and redistribution permissions.
5. Model-training, derived-data and backtesting permissions.
6. Retention limits and deletion obligations.
7. User/device/concurrency restrictions.
8. API/websocket limits, latency and availability commitments.
9. Correction and restatement behavior.
10. Commercial fees, renewal and audit rights.
11. Contract evidence and responsible owner.
12. Revalidation date.

A provider adapter must reject or suppress a use case that is not covered by its configured entitlement.

---

## 6. Research integrity requirements

The current Finance-Ai research standards remain authoritative:

- Raw data is immutable where source terms permit.
- Every observation has source and timestamp lineage.
- Event, publication, ingestion and availability time remain distinct.
- Availability time controls point-in-time as-of joins.
- Features are causal and cannot use future data.
- Dataset splits remain chronological.
- Walk-forward evaluation includes purging/embargo where required by overlapping labels.
- Test data is protected from fitting and model selection.
- Backtests include transaction costs and slippage.
- ML classification metrics are reported separately from financial performance.
- Candidate models are not automatically promoted.
- Negative and weak results remain in the research record.

The existing documented model results must not be described as proven profitability. Any new strategy must pass a declared, reproducible evaluation protocol.

---

## 7. Architecture implications and mandatory controls

1. Separate broker/account access from licensed market-data services.
2. Keep market-data entitlement checks at ingestion, storage, query and display boundaries.
3. Separate display and non-display use permissions.
4. Make provider connection quotas and rate limits configuration/capability-driven.
5. Maintain canonical timestamps and instrument identity across all adapters.
6. Keep raw and normalised data lineage.
7. Keep model/strategy decisions linked to source and model versions.
8. Preserve research-only and paper modes as separate from live trading.
9. Do not permit an LLM/agent to bypass policy, risk or broker controls.
10. Add a compliance review gate to every change that alters the order path or data usage.

---

## 8. Open research questions and blockers

| Question | Why unresolved | Required evidence |
|---|---|---|
| Which exchange-authorised vendor will supply multi-user display data? | Broker API terms may limit personal use | Written product quote and usage agreement |
| What non-display rights apply to internal model and strategy calculations? | NSE non-display policy is relevant to automated use | Written confirmation/contract for intended workflow |
| Which source is primary for each market/segment? | Provider coverage, quality and price vary | Sample dataset acceptance and entitlement matrix |
| What historical archive is adequate for each strategy horizon? | Data depth and intraday quality differ | Coverage report and correction analysis |
| Which broker supports the required retail algo operating model? | Each broker has its own APIs, controls and enablement | Broker-specific technical and compliance approval |
| Can a third-party platform provide the planned user-facing features? | Business API and data redistribution terms differ | Written broker/vendor and legal review |
| Which obligations apply to Trader King as a software/vendor provider? | Depends on business model, execution path and service terms | Qualified Indian securities counsel |
| What is the current implementation status of any late-2026 rule update? | Rules and circulars can change | Pre-release official-source recheck |

No production live-trading milestone should be unblocked by assumptions in this table.

---

## 9. Source register

All sources below were accessed or rechecked for this baseline on 29 November 2026. Provider pages may change without notice; save dated snapshots and re-verify before implementation/release.

### Regulation and exchanges
- SEBI 2025 retail algorithmic trading circular: https://www.sebi.gov.in/legal/circulars/feb-2025/safer-participation-of-retail-investors-in-algorithmic-trading_91614.html
- SEBI 2025 implementation timeline extension: https://www.sebi.gov.in/legal/circulars/sep-2025/extension-of-timeline-for-implementation-of-sebi-circular-dated-february-04-2025-on-safer-participation-of-retail-investors-in-algorithmic-trading-_96979.html
- NSE implementation standards, circular 471/2025: https://nsearchives.nseindia.com/content/circulars/INVG67858.pdf
- NSE Paid Non-Display Data: https://www.nseindia.com/static/market-data/non-display-data
- NSE non-display policy: https://nsearchives.nseindia.com/s3fs-public/inline-files/Non_Display.pdf
- NSE Data Sharing & Usage Policy: https://www.nseindia.com/static/market-data/data-sharing-usage-policy

### Broker APIs
- Upstox Market Data Feed V3: https://upstox.com/developer/api-documentation/v3/get-market-data-feed/
- Upstox Historical Candle V3: https://upstox.com/developer/api-documentation/v3/get-historical-candle-data/
- Upstox rate limits: https://upstox.com/developer/api-documentation/rate-limiting/
- Upstox API Usage Policy: https://upstox.com/developer/api-documentation/api-usage-policy/
- DhanHQ Live Market Feed: https://dhanhq.co/docs/v2/live-market-feed/
- DhanHQ Historical Data: https://dhanhq.co/docs/v2/historical-data/
- Zerodha Kite Connect: https://kite.trade/docs/connect/v3/
- Zerodha API exceptions/rate limits: https://www.kite.trade/docs/connect/v3/exceptions/
- Angel One SmartAPI: https://smartapi.angelone.in/docs
- Angel One WebSocket response structure: https://smartapi.angelone.in/docs/ResponseStructure
- Groww Trade API: https://groww.in/trade-api/docs/curl
- Groww historical data: https://groww.in/trade-api/docs/curl/historical-data

### Repository evidence
- [Accepted platform ADR-0031](../adr/ADR-0031-trader-king-platform-stack.md)
- [Current repository state](../CURRENT_STATE.md)
- [Existing market data and broker integration research](../research/MARKET_DATA_AND_BROKER_INTEGRATION.md)
- [Existing Personal Quant OS multi-agent blueprint](../research/MPFM_AUTONOMOUS_MULTI_AGENT_EXECUTION_BLUEPRINT.md)
- [MPFM trading system design](../research/FINANCE_AI_TRADING_SYSTEM_DESIGN.md)

---

**Research baseline rule:** These findings inform architecture and procurement. They do not replace contract review, broker onboarding, exchange approval, current legal advice or production conformance testing.
