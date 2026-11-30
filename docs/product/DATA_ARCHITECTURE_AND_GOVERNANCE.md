# Trader King — Data Architecture & Governance Specification

**Product:** Trader King — Powered by Personal Quant OS  
**Repository:** rudraksha127/Finance-Ai  
**Branch reviewed:** main  
**Repository baseline:** 2026-11-29  
**External policy verification:** 2026-11-30  
**Status:** Target specification grounded in current source inspection; implementation and vendor entitlements remain incomplete  
**Architecture baseline:** Preserve ADR-0031 modular monolith and existing Python research engine

> This document describes both the current repository evidence and the target architecture. The target model is a proposal for incremental extension, not a statement that all providers, database tables, feeds or controls are already implemented. Provider selection, contract entitlements and commercial rights require direct written confirmation before use.

---

## 1. Executive architecture decision

Trader King will use a **provider-neutral, provenance-first, point-in-time data architecture** with separate data planes for market/reference data, private broker/account data, corporate/fundamental/news data, user/product data and research/model artifacts.

The architecture must preserve the existing Finance-Ai Python research pipeline and connect it to the Trader King application through versioned contracts. It must not let UI routes, agent prompts or broker-specific SDKs become the source of truth for canonical financial data.

### 1.1 Core decisions

1. **Keep source-specific adapters at the ingestion boundary.** Provider formats, credentials, throttling, reconnect behavior and product entitlements stay inside adapter/integration modules.
2. **Use a canonical instrument master.** Every market event and research observation resolves to an immutable internal instrument identity plus a versioned provider/exchange mapping.
3. **Carry temporal and provenance metadata with data.** A market value must retain its source, product, timestamps, entitlement scope, freshness, transformation and version lineage.
4. **Preserve raw data immutably.** Corrections create new source revisions or correction events; they do not silently rewrite the raw evidence used by prior research runs.
5. **Apply point-in-time rules to research.** Features, fundamentals, corporate actions, news and labels must be computed only from information available at the experiment's as-of time.
6. **Make entitlement a server-side policy decision.** A user preference is not a provider licence. Access is granted only when provider/product terms allow the requested use, audience, geography, storage, transformation and distribution.
7. **Separate transactional data from analytical artifacts.** PostgreSQL owns product state and metadata. Versioned Parquet/JSON artifacts remain suitable for research datasets and reproducibility. Additional analytical infrastructure is conditional on measured need.
8. **Do not confuse broker APIs with a shared market-data licence.** Broker account resources and exchange-authorised market-data subscriptions are independent integration planes.
9. **Treat demo and synthetic data as an isolated environment.** It must never be returned with a live/licensed provenance label or participate in a production recommendation path.
10. **Fail closed for required production data.** Missing entitlement, stale feed, missing calendar, unknown instrument or required storage outage must produce explicit unavailable/degraded states.

### 1.2 Not in scope for this specification

- Selecting or purchasing a specific historical, news, fundamental, MCX or exchange data vendor.
- Enabling broker order placement or live trading.
- Replacing the current Python research engine.
- Moving the current modular monolith to microservices.
- Introducing Kafka, ClickHouse, a vector database or a workflow engine without an ADR and measured use case.
- Claiming that an exchange or broker has approved any use not stated in an executed agreement.

---

## 2. Data planes and trust boundaries

### 2.1 Logical data planes

| Plane | Primary contents | System of record | Primary consumers |
|---|---|---|---|
| Market data | Trades, quotes, candles, book snapshots, indices, market status | Licensed provider source plus immutable normalized archive | Charts, scanner, features, strategies, risk and agents |
| Reference data | Instruments, symbols, exchange mappings, lot/tick sizes, calendars, contract master | Versioned canonical reference registry | All market, broker, research and portfolio domains |
| Corporate/fundamental | Results, ratios, shareholding, corporate actions, filings | Licensed vendor/exchange records plus point-in-time archive | Research, factor models, portfolio context |
| News/events/macro | News, exchange announcements, economic events, macro releases | Licensed provider archive with source and publication metadata | Event intelligence, research, alerting and agent evidence |
| Broker/account | Consented account identity, funds, positions, holdings, orders, fills and charges | Broker as authoritative source; Trader King stores normalized snapshots/events | Owner-scoped portfolio, journal, risk and financial operations |
| User/product | Profiles, watchlists, plans, layouts, preferences, journals, approvals | PostgreSQL transactional database | Next.js product application and scoped agents |
| Quant/research | Features, labels, datasets, experiments, models, backtests, predictions | Python artifacts/model registry plus application metadata references | Quant research, MPFM, strategy evaluation and governance |
| Agent/evidence | Task context, evidence references, source citations, agent decisions and memory | Future durable workflow/evidence store | Personal Quant OS |
| Audit/operations | Ingestion runs, data quality, entitlement decisions, security events and recovery records | Append-oriented operational/audit store | DataOps, CDO, CRO, compliance and SRE |

### 2.2 Ingestion and consumption flow

1. Provider adapter authenticates to a source and checks its configured product entitlement.
2. Adapter validates provider response shape and creates a provider-neutral event.
3. Ingestion boundary resolves provider instrument mapping to a canonical instrument.
4. Temporal normalization preserves source timestamps and converts instants to the canonical UTC representation.
5. Validation applies schema, session, sequence, range, duplicate, freshness and quality rules.
6. Raw event evidence is persisted immutably with provider/product identity and content checksum.
7. Canonical normalized event or bar is appended to the current normalized dataset version.
8. Derived values (features, indicators, analytics) reference exact input versions and transformation versions.
9. Dataset/model/strategy workflows consume only data whose entitlement and point-in-time requirements pass.
10. API and UI return field-level provenance, freshness and permitted-use metadata.
11. Agents receive only the data products permitted for their task, user/tenant, tool and provider agreement.

### 2.3 Separate broker and market-data paths

**Broker/account plane**

User consent → broker OAuth/authorization → encrypted token vault → broker-specific adapter → account snapshot/events → normalized private account records → owner-scoped portfolio/risk/journal.

**Market-data plane**

Exchange/vendor subscription → licensed market-data adapter → provider/product entitlement enforcement → raw/canonical market archive → market widgets/research/derived analytics subject to the relevant agreement.

A user connecting Upstox, Angel One, Groww or Zerodha does not automatically create a platform-wide market-data entitlement. Broker private-use data must not be fanned out to other users, shared workspaces, general-purpose caches, tenant dashboards or agents outside the permitted account scope.

---

## 3. Current repository baseline

### 3.1 Existing Python data foundations

The repository already includes a valuable research-ingestion lifecycle:

- Historical source protocol with normalized FetchParams and FetchedData records.
- Yahoo Finance daily, weekly and monthly OHLCV adapter.
- Provider-specific HTTP error categories and bounded retry/backoff behavior.
- File-backed instrument registry.
- Provider-neutral normalization to a validated Candle domain object.
- OHLC/volume/timestamp validation.
- Raw CSV storage with duplicate detection and material-conflict reporting.
- Ingestion metadata journal in append-only JSONL.
- SHA-256 checksums and source/run metadata.
- Cleaning pipeline, validation report and transformation audit.
- Data-quality report with completeness, validity, consistency, freshness and uniqueness dimensions.
- Versioned feature registry, feature validation and immutable feature artifacts.
- Versioned dataset metadata/manifest and immutable train/validation/test Parquet artifacts.
- Hashes derived from input source checksums, feature and label versions, build configuration, feature names, split boundaries and record counts.
- Chronological split and leakage-oriented tests.

The current Python store is a file-based MVP, not a shared production data lake. It must be preserved and integrated incrementally rather than discarded.

### 3.2 Existing Trader King application data foundations

The NestJS application currently includes:

- MarketDataProviderService with adapter abstractions, supported exchanges, hardcoded allowed use cases and in-memory latest-tick/dedup/sequence state.
- MarketTickEvent with provider ID, symbol, exchange, sequence, prices, volume, exchange/provider/receive/availability timestamps and a provenance field.
- HistoricalDataService with PointInTimeBar fields and as-of filtering.
- SecurityMasterService with canonicalId, exchange symbol, asset class, segment, sector, ISIN field, lot/tick size, multiplier, currency, trading status, aliases and historical symbols.
- MarketCalendarService with exchange/timezone/session/holiday fields.
- FeatureEngineeringService with schemaVersion and an as-of field.
- User DataPermission model for AI history, journal insights, telemetry and export format.
- BrokerConnection model in READ_ONLY_SYNC mode.
- AuditLog model and user-scoped product records.

### 3.3 Current source gaps requiring explicit remediation

| ID | Finding from current source | Consequence | Required action |
|---|---|---|---|
| DATA-001 | Current market tick state, sequence maps and dedup keys are in process memory | Restart or multi-replica operation loses consistent latest state and gap history | Persist normalized events and move cache to a shared store |
| DATA-002 | HistoricalDataService generates synthetic candles when a symbol has no cached series, then labels them HISTORICAL_CACHE | Synthetic sample bars can be mistaken for historical evidence | Use a distinct SYNTHETIC/DEMO provenance and disable this fallback in production |
| DATA-003 | HistoricalDataService contains hardcoded corporate-action examples | Adjustment history is not authoritative or complete | Ingest sourced actions with effective/publication/availability timestamps and evidence |
| DATA-004 | Point-in-time history and feature methods default asOf to 2099-01-01 | A caller omitting asOf silently requests a far-future snapshot; reproducibility is weakened | Require asOf for research/backtest; separate explicit live/latest query |
| DATA-005 | FeatureEngineeringService inserts fixed spread, OI change and PCR estimates | Features are not sourced microstructure/derivative observations | Make missing data null/unavailable; compute only from entitled input events |
| DATA-006 | isFeedStale returns false when no tick exists | Absence of a feed can be interpreted as not stale | Introduce NO_DATA/UNKNOWN state distinct from FRESH |
| DATA-007 | MarketDataProviderService has assertEntitlement, but user tick ingestion does not demonstrate provider machine authentication or full policy enforcement | Entitlement metadata is not a complete ingestion security boundary | Invoke entitlement checks at adapter and use-case boundary; use provider service identities |
| DATA-008 | Service-level allowUseCases is hardcoded for two adapters | No agreement-level or tenant/user-level entitlement registry exists | Persist provider product agreements and enforce use-case decisions centrally |
| DATA-009 | SecurityMasterService derives IDs and fields from a static instrument catalogue | Registry is a useful prototype, not an authoritative full exchange contract master | Introduce versioned instrument/exchange/provider mappings |
| DATA-010 | Python instrument registry is ticker-keyed with optional exchange rather than a full multi-exchange contract identity | Same ticker across exchanges or derivatives can collide | Map to canonical instrument IDs and retain provider-specific identifiers |
| DATA-011 | MarketCalendarService uses a hardcoded 2026 holiday map and generic Thursday expiry logic | Special sessions, exchange holidays and current derivative expiry schedules may be inaccurate | Load versioned authoritative exchange calendars and contract masters |
| DATA-012 | App DataPermission records user preferences, not source licences | User opt-in cannot grant redistribution, non-display or training rights | Separate user consent/preferences from provider entitlement policy |
| DATA-013 | Existing DATA_PROVENANCE enum contains only ML_ENGINE, HISTORICAL_CACHE and DEMO | Cannot distinguish live licensed, delayed, broker-private, research archive, derived or synthetic data | Introduce a richer versioned provenance contract |
| DATA-014 | Prisma schema has no provider product, licence, entitlement, ingestion run, normalized market event or dataset reference model | Application policy and data lineage are not first-class persisted entities | Add additive schema migrations and repository interfaces |
| DATA-015 | Corporate/news/fundamental service uses static records and derived catalogue values | It is not a licensed live corporate-data or news integration | Keep as fixtures until source contract and point-in-time archive exist |

### 3.4 Existing quality-score caution

The Python quality score currently uses completeness 30%, validity 30%, consistency 20%, freshness 10% and uniqueness 10%, with defined quality gates. This is appropriate as a baseline for its current daily OHLCV pipeline, but not a universal score for all data classes.

For example, freshness thresholds must vary by product:
- A streaming quote can become stale in seconds.
- A 1-minute candle should be judged against its interval and exchange session.
- A daily bar should be judged against the exchange calendar and provider publication schedule.
- A corporate filing is not stale merely because it is older; its source/version and correction state matter.
- A static instrument master is checked against effective-date/version validity, not tick freshness.

Keep per-domain quality gates and hard blocking rules. A high aggregate score must never hide missing required entitlement, unknown instrument, timestamp corruption or sequence gap.

---

## 4. Canonical identity and security master

### 4.1 Identity rules

The canonical instrument identifier is immutable and independent of the currently displayed trading symbol.

Recommended canonical attributes:

| Attribute | Meaning |
|---|---|
| canonicalInstrumentId | Stable internal UUID/ULID, never derived solely from a symbol string |
| instrumentType | EQUITY, INDEX, FUTURE, OPTION, COMMODITY, CURRENCY, ETF, BOND, etc. |
| exchangeId | Canonical exchange identifier |
| segmentId | Equity, equity derivatives, currency derivatives, commodity derivatives, etc. |
| marketMic / exchangeCode | Standardized exchange identity where applicable |
| tradingSymbol | Exchange-listed trading symbol |
| exchangeInstrumentToken | Provider/exchange-specific numeric or string token |
| isin | Security identifier when available/applicable |
| underlyingInstrumentId | Parent/underlying instrument for derivatives |
| expiryDate | Contract expiry date |
| strikePrice | Option strike |
| optionRight | CE/PE or standardized CALL/PUT |
| contractMultiplier | Contract/price multiplier |
| lotSize | Effective lot size with validity dates |
| tickSize | Effective tick size with validity dates |
| quoteCurrency | Quoted currency |
| settlementCurrency | Settlement currency if distinct |
| tradingStatus | ACTIVE, HALTED, SUSPENDED, EXPIRED, DELISTED |
| validFrom / validTo | Effective validity interval |
| firstSeenAt / lastObservedAt | System observation timestamps |
| masterVersion | Version of the master snapshot |
| sourceReferences | Evidence/source mapping references |

### 4.2 Provider mapping

Store mappings independently:

- providerId;
- providerProductId;
- providerInstrumentId/token;
- providerSymbol;
- exchange and segment;
- canonicalInstrumentId;
- mapping status;
- validFrom/validTo;
- source version and observed timestamp;
- confidence and reviewer/evidence metadata for manual mappings.

Do not infer instrument identity from symbol text alone. All market and broker events must resolve to a canonical ID before joining.

### 4.3 Derivative identity

A derivative contract is not just the underlying symbol. Its identity must include:

- exchange and derivative segment;
- underlying canonical ID;
- expiry;
- strike;
- option type (where applicable);
- contract multiplier/lot size;
- currency;
- provider contract ID and validity.

Expiry and lot size are effective-dated reference data. Historical research must use the instrument master valid at the historical point in time, not today's lot size or contract mapping.

### 4.4 Symbol changes and corporate actions

- Preserve historical symbols and provider mappings.
- Record symbol change as an event with effective and availability timestamps.
- Model merger/demerger, split, bonus, rights and dividend events separately.
- Do not rewrite original raw OHLCV records.
- Generate adjusted datasets as versioned derivations with a declared action set and adjustment methodology.
- Preserve both raw/unadjusted and adjusted values and identify which one a model consumed.

---

## 5. Canonical temporal model

Financial systems need more than one timestamp. The target event contract must distinguish:

| Field | Meaning | Example use |
|---|---|---|
| eventTime / exchangeTime | When the market event occurred or exchange timestamped it | Trade, quote, candle or book event time |
| validTime / effectiveTime | When a reference fact or corporate action is effective in the real world | Lot size, symbol change, dividend, index membership |
| publicationTime | When issuer, exchange or publisher made the information public | Results, filing, macro release or news |
| providerTime | When the provider produced/published its representation | Vendor feed delivery |
| receivedAt | When Trader King infrastructure first received the payload | Ingestion latency and outage diagnosis |
| availableAt | Earliest point at which the product could legally and operationally use the information | Point-in-time backtest and leakage control |
| processedAt | When the normalized record was validated and persisted | Pipeline latency |
| computedAt | When a feature, prediction or derived metric was computed | Reproducibility |
| correctedAt / revisionTime | When a source correction or restatement became known | Revision history |
| asOf | The explicit knowledge cut-off used by a query or experiment | Reproducible backtest |

### 5.1 Two temporal axes

Use both:
- **Valid/effective time:** when the fact applies to the market/company/instrument.
- **System/availability time:** when the system actually knew or was permitted to use it.

This is required for corporate actions, fundamentals, news, instrument mappings and calendar revisions.

An historical record can be effective on an earlier date but only become public later. A backtest at an earlier asOf must not see the later information.

### 5.2 Timestamp representation

Target canonical storage:
- Represent actual instants in UTC using timezone-aware timestamps (PostgreSQL TIMESTAMPTZ or equivalent).
- Preserve the original provider timestamp and timezone/offset as received.
- Store exchange-local session date and exchange timezone as explicit reference metadata.
- Display in the user's preferred timezone only at the presentation layer.
- Use half-open intervals for time range queries: [start, end).
- Do not treat midnight UTC as the exchange session close; define daily-bar timestamp semantics per provider/market.

**Migration note:** The existing Python MVP explicitly uses naive-UTC datetimes and daily date-only timestamps. Do not silently reinterpret them. Preserve them as UTC under a documented legacy contract, add explicit timezone/version metadata, and migrate only through an approved migration plan. Intraday and multi-exchange data must use an explicit offset-aware canonical instant.

### 5.3 Point-in-time query rules

- Research/backtest APIs must require an explicit asOf value.
- Live/latest endpoints must use a separate contract with source timestamp, receive timestamp and freshness policy.
- Missing asOf must never silently default to a far-future date.
- Queries filter on availableAt, not only eventTime.
- Corporate-action adjustment must use only action events available by asOf.
- Fundamentals use the publication/availability time of the exact result revision.
- News uses the original publication time and the time the licensed source made it available.
- Calendar and instrument-master records use their version/effective interval.
- Late-arriving records are recorded with a later availableAt and must not be backdated into prior live decisions.
- Corrections create new revisions; prior experiment artifacts retain the exact revision they used.

### 5.4 Candle contract

Every candle must define:

- canonicalInstrumentId;
- exchange and segment;
- interval and bar convention;
- barStartTime and barEndTime;
- open, high, low, close;
- volume and volumeUnit;
- tradeCount where provided;
- adjustedClose only when source supports it, separately versioned;
- source/provider/product IDs;
- source event and availability timestamps;
- market session and calendar version;
- raw event/batch reference;
- provenance and entitlement reference;
- correction/revision status;
- schema version.

Uniqueness key: canonicalInstrumentId + interval + barStartTime + bar convention + source/product revision policy. Do not rely on symbol + timestamp alone across exchanges.

### 5.5 Quote/trade/book contracts

Keep different observations distinct:

- **Trade:** executed price, size, side/aggressor if provided, exchange sequence and trade ID.
- **Quote/L1:** bid/ask prices and sizes, quote conditions, sequence and timestamps.
- **Book/L2:** depth levels, update action, order count/size as provided, snapshot/update sequence and reset marker.
- **Candle:** interval aggregation with explicit bar boundaries.
- **Indicative/reference:** official close, index value, delayed snapshot or reference price with its own semantics.

A synthetic spread around the last candle close is not a bid/ask quote. An interpolated price ladder is not Level 2 data. A derived depth imbalance is permitted only when its input book data and entitlement allow the derivation.

---

## 6. Canonical provenance and data-quality model

### 6.1 Provenance taxonomy (target)

The current shared contract exposes only ML_ENGINE, HISTORICAL_CACHE and DEMO. This is insufficient for a multi-provider platform.

Introduce a versioned, richer provenance taxonomy:

| Provenance | Meaning |
|---|---|
| REALTIME_LICENSED | Real-time exchange/vendor data with valid licence and freshness |
| DELAYED_LICENSED | Contractually delayed market-data product |
| SNAPSHOT_LICENSED | Licensed snapshot with capture timestamp |
| HISTORICAL_LICENSED | Licensed historical archive |
| BROKER_PRIVATE | Data from a connected user's own broker account/API, private-use scope |
| RESEARCH_ENGINE | Output from the Finance-Ai research engine; inputs identified separately |
| DERIVED | Derived analytics/features referencing their source records and transform version |
| USER_SUPPLIED | Imported by the user; not verified by a provider |
| PUBLIC_REFERENCE | Public/reference data with declared source and permitted use |
| DEMO | Curated sample/demo fixture; no live-data claim |
| SYNTHETIC | Generated simulation or synthetic observations |
| UNAVAILABLE | No admissible data is available for the request |

Provenance describes origin/processing. It does not by itself prove use rights. Every response also needs an entitlement decision and freshness state.

### 6.2 Independent metadata axes

Do not overload one status field. Keep separate:

- provenance;
- source/provider/product;
- freshness: FRESH, STALE, DELAYED, MISSING, UNKNOWN;
- quality gate: PASS, PASS_WITH_WARNINGS, REVIEW_REQUIRED, FAIL;
- entitlement: ALLOWED, DENIED, EXPIRED, UNKNOWN, PENDING_REVIEW;
- source health: CONNECTED, DEGRADED, DISCONNECTED, RATE_LIMITED, AUTH_FAILED;
- revision state: CURRENT, SUPERSEDED, CORRECTED, QUARANTINED;
- environment: DEVELOPMENT, TEST, STAGING, PRODUCTION.

A record can be real-time licensed but stale, or historical licensed but perfectly valid for an as-of research window. A missing source must not be treated as fresh.

### 6.3 Quality rules by data product

**Market events**
- Required schema and supported field types.
- Finite, positive prices where applicable.
- Valid bid <= ask except for declared crossed/auction conditions.
- Nonnegative sizes and volume.
- Valid instrument mapping.
- Source sequence and replay checks.
- Timestamp plausibility and market-session context.
- Duplicate and correction handling.
- Gap detection and recovery status.
- Provider heartbeat and per-instrument freshness.

**OHLCV**
- OHLC relationships and positive prices.
- Nonnegative volume.
- Expected timestamp/bar boundaries.
- Exchange session and holiday check.
- Missing-bar/gap analysis.
- Duplicate key and material conflict handling.
- Corporate-action/version consistency.
- Source coverage and data delay.

**Fundamentals**
- Source, fiscal period and statement type.
- Publication/availability timestamp.
- Unit and currency normalization.
- Consolidated/standalone designation.
- Restatement/revision tracking.
- Ratio calculation formula and version.
- Missing-value and denominator rules.

**News/events**
- Original publication and provider availability times.
- Source identity and URL/document ID where allowed.
- Duplicate/content hash policy.
- Classification: filing, official release, editorial news, rumour or unverified input.
- Entity/instrument mapping confidence.
- Language, event time and correction status.
- Prompt-injection/content-safety treatment for agent consumption.

**Instrument/reference**
- Exchange/segment mapping completeness.
- Effective-dated lot/tick/currency/contract fields.
- Alias and symbol collision validation.
- Source version and conflict report.

### 6.4 Quality scoring and hard gates

The existing five-dimension Python score may remain for the current daily OHLCV research pipeline. Add domain-specific metrics and critical blockers.

Hard-block a record or batch when:
- entitlement is missing or use case is disallowed;
- canonical instrument identity is unknown or ambiguous;
- timestamps are invalid or future-dated beyond tolerance;
- event sequence/replay integrity cannot be established;
- required price fields are invalid;
- a corporate-action or instrument mapping revision is unresolved;
- source payload checksum/manifest fails;
- a production path receives DEMO or SYNTHETIC data where licensed/real input is required.

A numeric quality score cannot override a hard blocker.

### 6.5 Quarantine and correction handling

- Store raw payload reference and validation report.
- Quarantine invalid/out-of-contract records.
- Preserve the rejected reason, rule ID, source and ingestion run ID.
- Never silently discard material source conflicts.
- Do not modify historical raw bytes to “fix” bad values.
- Publish corrected normalized versions with supersession references.
- Provide data steward review for unresolved mapping or corporate-action conflicts.

---

## 7. Provider entitlement and data-rights governance

### 7.1 Separate four concepts

1. **User consent:** what the user authorizes Trader King to access or process on their behalf.
2. **Provider entitlement:** what the vendor/exchange agreement permits Trader King and the subscribing entity to do.
3. **Application authorization:** which user, tenant, agent or service may access a data product within that permission.
4. **Technical provenance:** where the returned value actually came from and how it was transformed.

A user cannot grant Trader King rights that the provider contract does not provide. A DataPermission setting is not a substitute for a market-data subscription or a non-display agreement.

### 7.2 Required entitlement dimensions

Every provider data product must define:

- provider legal entity and product ID;
- agreement/contract reference and version;
- subscriber legal entity;
- customer/tenant or end-user scope;
- source exchanges, segments and asset classes;
- product depth and granularity;
- real-time/delayed/snapshot/EOD/historical classification;
- permitted use cases;
- display/non-display classification;
- internal analysis and derived-data rights;
- model training and evaluation rights;
- caching and storage rights;
- retention period;
- redistribution and external export rights;
- permitted channels and end-user count;
- geography/region and infrastructure constraints;
- attribution/disclaimer requirement;
- audit/inspection duties;
- start, expiry, renewal and termination dates;
- restrictions on derived datasets, indexes and composite products;
- evidence document location, reviewer and last legal review date.

### 7.3 Use-case vocabulary

Use a controlled vocabulary and require an explicit decision for every access:

- PRIVATE_USER_ANALYSIS
- PRIVATE_USER_DISPLAY
- PLATFORM_USER_DISPLAY
- COMMERCIAL_DISPLAY
- INTERNAL_NON_DISPLAY
- PORTFOLIO_VALUATION
- RISK_MANAGEMENT
- ALGORITHM_DECISION_SUPPORT
- BACKTESTING
- PAPER_TRADING
- SHADOW_RESEARCH
- MODEL_TRAINING
- MODEL_EVALUATION
- DERIVED_DATA_CREATION
- EXPORT
- REDISTRIBUTION
- AGENT_CONTEXT
- LONG_TERM_ARCHIVE

A provider may permit one use and deny another. The policy engine must not infer permission from a generic “connected” flag.

### 7.4 Entitlement evaluation

Every provider data request should be evaluated against:

- source provider and product;
- tenant/subscriber agreement;
- user or service identity;
- use case;
- data product and segment;
- requested display audience;
- operation (read, store, transform, export, train, redistribute);
- region and deployment context;
- retention and contract validity.

Decision output: ALLOW, DENY or REQUIRE_REVIEW, with policy ID, agreement ID, reasons and expiry.

Default is DENY when:
- provider/product is unknown;
- agreement is missing/expired;
- use case is not enumerated;
- audience is larger than permitted;
- retention is longer than permitted;
- training or redistribution terms are unresolved;
- the provider has not approved the product's intended commercial use.

### 7.5 User preference vs licence examples

| Situation | User setting | Provider entitlement | Expected result |
|---|---|---|---|
| User allows AI history analysis | Enabled | Training/analysis use denied | Deny that data use |
| User disables anonymous telemetry | Disabled | Provider permits technical telemetry | Do not collect; user preference is stricter |
| User connects broker | Connected | Broker market-data token is private-use only | Data stays within owner's permitted private scope |
| Tenant purchases exchange display | Any | Contract permits defined end-user display | Allow only subscribed users/products/channels |
| Agent requests a quote for report | Agent allowed to run | Data product forbids agent context/derived use | Deny agent tool call |
| Data is licensed for historical backtest | N/A | Display not included | Permit research path; deny UI streaming/display unless separately licensed |

---

## 8. Provider and product selection framework

Specific vendors for historical entitlements, news, fundamentals/corporate data and MCX data have not been named in the repository decisions inspected. Keep the architecture provider-neutral until procurement and legal review select an actual product.

### 8.1 Provider categories

| Category | Selected direction | Required evidence before implementation |
|---|---|---|
| Broker account APIs | Upstox, Angel One, Groww and Zerodha are the primary broker candidates | OAuth/account read scopes, token lifecycle, rate limits, account ownership, terms and current integration rules |
| Historical market data | A dedicated historical data entitlement provider | Exchange/instrument coverage, intraday history depth, corrections, corporate actions, storage, backtest, training and commercial rights |
| NSE/BSE market feed | Licensed exchange or exchange-authorised vendor feed | Real-time/delayed products, depth, segments, non-display rights, user display, caching and redistribution agreement |
| MCX data | Dedicated MCX data access provider | Contract/instrument master, real-time/history coverage, depth, non-display/display and retention rights |
| Fundamentals/corporate data | Dedicated company and corporate-data API | Point-in-time financial statements, corporate actions, filings, restatements, historical coverage and derived/model-use rights |
| Financial news/events | Licensed news and event API | Publication archive, timestamp quality, content display, storage, summarization/LLM use, redistribution and attribution |
| Macro/global data | Approved source by instrument/region | Historical revisions, calendar coverage, source quality, delay and licensing |

### 8.2 Provider evaluation scorecard

Evaluate each candidate against:

1. Exchange and asset-class coverage.
2. Historical depth and interval completeness.
3. Live/snapshot/delayed feed modes.
4. Bid/ask/L1/L2/market-by-price/order-by-order availability.
5. Corporate-action and symbol-master quality.
6. Timestamp semantics and correction policy.
7. Data quality, uptime and recovery channels.
8. WebSocket/REST/bulk delivery protocol and API limits.
9. Licensing for display, non-display, research, backtesting, model training and SaaS.
10. Retention, caching and derived-data rights.
11. Indian region/data residency and operational requirements.
12. Pricing model and scale economics.
13. Support SLA, incident notices and change-management process.
14. Sandbox, sample files and production onboarding.

No adapter should enter production only because a public API endpoint works.

---

## 9. Vendor-specific research and policy implications

External facts in this section were checked on 2026-11-30. The agreement and provider documentation in force at signing remain controlling.

### 9.1 Upstox API usage policy

The current Upstox API Usage Policy states that market data obtained through the broker APIs may be used for the user's own private analysis, stored for private use and used for private backtesting/ML research, but may not be shown to other users of a website/app/platform or redistributed. It also states that a platform fetching data solely to serve end users should connect to an exchange-authorised data vendor. Upstox says new Business API onboarding is on hold while the regulatory position for third-party platforms is clarified.

**Architecture decision:** Upstox broker data is a user-private broker/account or private-analysis integration unless a separate written arrangement explicitly authorizes broader use. Do not use the user's Upstox token as a shared Trader King SaaS feed.

Source: https://upstox.com/developer/api-documentation/api-usage-policy/

### 9.2 NSE non-display usage

NSE's non-display policy defines non-display use to include market data in automated calculations or algorithms supporting trading decisions or platform operation. It explicitly includes examples such as algorithmic trading, automated order/quote generation, smart order routing, portfolio valuation and risk management, and also addresses derived data for internal analysis.

**Architecture decision:** Market-data product entitlement must be classified independently for display and automated/non-display use. Do not assume the UI display licence automatically covers model features, strategy decisions or portfolio-risk calculations.

Official source page (updated 2026-04-24): https://www.nseindia.com/static/market-data/non-display-data  
Policy PDF: https://nsearchives.nseindia.com/web/sites/default/files/inline-files/Non_Display_Policy.pdf

### 9.3 NSE data sharing and usage policy

NSE's data sharing policy requires a relevant agreement to define intended use and how data is received, transmitted, handled or disseminated. Its policy also describes restrictions on redistribution, ownership, use in custom/composite indices and audit/inspection.

**Architecture decision:** Provider contract terms must be machine-readable in the entitlement registry and enforced at API, cache, export and agent-tool boundaries.

Source: https://www.nseindia.com/static/market-data/data-sharing-usage-policy

### 9.4 SEBI research/analysis data policy

SEBI Circular SEBI/HO/DEPA-II/DEPA-II_SRG/P/CIR/2024/178 dated 2024-12-20 directs exchanges, clearing corporations and depositories to classify available data into research/analysis baskets. The first basket concerns aggregate/analysed data that may be shared publicly; restricted data is not automatically public. The circular is a specific research/analysis sharing policy, not a blanket licence to redistribute live raw feeds or to commercially operate a trading platform.

**Architecture decision:** Treat official research-basket datasets as a distinct source/product with exact published scope and terms. Do not generalize them to live feed, private identifiers or raw market-by-order information.

Source: https://www.sebi.gov.in/legal/circulars/dec-2024/policy-for-sharing-data-for-the-purpose-of-research-analysis_90088.html

### 9.5 SEBI educational price-data rules

SEBI circular HO/47/17/12(11)2025-MRD-POD3/I/11107/2026 dated 2026-05-08 addresses norms for sharing and usage of price data for educational purposes and refers to earlier restrictions/time lag for educational sharing.

**Architecture decision:** Educational/paper/simulation features must be reviewed separately from private use and commercial display. Do not assume a delayed data feed can be republished to an unrestricted virtual-trading environment.

Source: https://www.sebi.gov.in/sebi_data/attachdocs/may-2026/1778242522289.pdf

### 9.6 BSE information products

BSE publishes information-product categories including real-time, delayed, EOD, historical trade and corporate data. Its tariff/product material is useful for identifying product categories, but only a selected product's executed agreement will establish Trader King's actual permissions.

Sources:
- https://www.bseindia.com/downloads1/Information_Products_Pricing_Sheet.pdf
- https://marketdata.bseindia.com/

---

## 10. Storage architecture

### 10.1 Storage responsibilities

| Storage layer | Owns | Does not own |
|---|---|---|
| PostgreSQL / Prisma | User/account metadata, instrument master, provider mappings, entitlement/contract metadata, ingestion manifests, corporate-action master, calendar versions, dataset/model references, workflow/approval records | High-frequency tick analytics at unbounded scale or raw research artifact blobs |
| Object storage (S3-compatible) | Immutable raw payloads, normalized Parquet partitions, research datasets, feature artifacts, model artifacts, source documents subject to rights | Transactional user preferences and mutable workflow state |
| Redis/cache (conditional) | Latest permitted snapshots, short-lived quote cache, rate-limit state, idempotency locks, live fanout coordination | System of record, research archive or evidence retention |
| Python local filesystem | Current MVP raw CSV, ingestion journals, feature and dataset Parquet/JSON artifacts | Multi-instance production shared storage |
| Analytical column store (conditional) | Large volume historical/tick/book analytics and high-concurrency aggregate queries | User identity/session and transactional product records |
| Search/vector index (conditional) | Searchable, permitted research documents and agent evidence references | Authoritative content or permission policy; every hit must re-check source authorization |

### 10.2 PostgreSQL as product metadata/system of record

PostgreSQL should own transactional records and metadata linking objects to exact versions and checksums. Add domain repository interfaces around PersistenceService before expanding schema.

Recommended additive entities:

- Provider
- ProviderProduct
- ProviderAgreement
- DataEntitlement
- EntitlementDecisionAudit
- DataSourceCredentialReference (vault reference only)
- Instrument
- InstrumentIdentifier
- InstrumentMapping
- InstrumentMasterVersion
- MarketCalendarVersion
- CorporateAction
- IngestionRun
- IngestionBatch
- RawObjectManifest
- DataQualityReport
- NormalizedDatasetVersion
- DatasetSourceLineage
- FeatureSetVersion
- ResearchDatasetVersion
- DataCorrection / DataRevision
- BrokerAccountSnapshot metadata (actual secret stays in vault)
- DataAccessAudit
- DataRetentionPolicy

These are candidate domain entities, not a final Prisma migration. Exact relations and partitioning require detailed database specification and ADR where architecture changes are material.

### 10.3 Object storage and immutable artifacts

Use content-addressed or manifest-addressed paths. Example layout:

- raw/provider/product/exchange/segment/date/ingestion-id/
- normalized/domain/version/exchange/instrument/date/
- corporate-actions/source/version/
- fundamentals/provider/product/period/revision/
- news/provider/product/publication-date/
- features/feature-set-version/instrument/date-range/
- datasets/dataset-version/
- models/model-family/model-version/
- reports/research-run-id/

The layout is logical; final bucket/container and prefix policy depend on chosen provider and licence restrictions.

Every persisted artifact needs:
- object key/reference;
- SHA-256 checksum;
- byte size and media type;
- schema version;
- source/provider/product;
- creation and availability timestamps;
- licence/entitlement reference;
- retention classification;
- encryption and access policy;
- parent/source artifact references;
- immutable run/version identifier.

### 10.4 Cache rules

- Cache key includes provider/product, canonical instrument, entitlement scope and data mode.
- Do not share private broker data across users.
- Do not cache longer than a provider agreement permits.
- A stale cache cannot be relabelled as real-time.
- When provider connection fails, return last-known value only with last update time and explicit STALE state if contract allows.
- A cache miss must return missing/unavailable, not synthetic values in production.
- Cache eviction is not a legal retention mechanism; retention and deletion must be explicit.
- Entitlement changes invalidate affected shared caches and derived views.

### 10.5 Conditional analytical scale path

Start with PostgreSQL metadata + object storage Parquet + bounded Redis cache. Add ClickHouse or another analytical store only when:
- measured tick/book ingestion volume or query concurrency exceeds PostgreSQL/object-store query capability;
- high-resolution historical aggregations materially affect product performance;
- retention, partitioning and operational team capacity are understood.

Add a durable streaming platform only when there is a demonstrated need for multiple independent consumers, replayable event fanout, sustained burst throughput or strict delivery guarantees that a PostgreSQL outbox plus workers cannot meet.

---

## 11. Research lineage and reproducibility

The existing Python metadata model is a strong foundation. Extend it rather than create a competing dataset registry in NestJS.

### 11.1 Dataset version must identify

- canonical instrument master version;
- provider and data product;
- source raw object checksums;
- source correction/revision IDs;
- provider contract/entitlement version and allowed research use;
- ingestion pipeline code version;
- normalization and cleaning versions;
- calendar version;
- corporate-action version and adjustment method;
- feature-set version/hash;
- label-set version/hash;
- dataset config and filters;
- instrument universe and exclusions;
- interval and time boundaries;
- as-of policy and availableAt cut-off;
- purge/embargo and split boundaries;
- quality report and exclusions;
- code commit/container build identifier;
- exact train/validation/test artifact hashes.

### 11.2 Feature lineage

Every feature version must identify:
- feature ID/name and formula;
- input fields and source tables/objects;
- lookback and interval;
- availability-time rule;
- normalization and missing-value policy;
- unit/currency;
- implementation version and checksum;
- validation report;
- feature schema compatibility.

Do not compute features from guessed bid/ask, fabricated PCR/OI or sample fundamentals and present them as live market microstructure features.

### 11.3 Model prediction lineage

Every prediction must reference:
- model version/checksum;
- feature schema and feature values/manifest;
- instrument ID/master version;
- source dataset/event references;
- explicit asOf;
- inference timestamp;
- model calibration version;
- data freshness and entitlement check;
- output distribution and uncertainty;
- abstention/no-trade decision reason.

An LLM-generated narrative is separate from the quantitative prediction and must reference the evidence set it summarizes.

### 11.4 Research data rights

A data licence that permits internal historical analysis may not permit display, external export, SaaS use, model training, redistribution or retention after contract termination. Each dataset artifact must inherit the strictest applicable source restriction or require a separately reviewed derived-data right.

---

## 12. Data retention, deletion and compliance

### 12.1 Data classification

| Class | Examples | Access and handling |
|---|---|---|
| Public | Public market calendar, public corporate disclosure | Public or authenticated based on product policy; source terms still apply |
| Licensed market data | Quotes, candles, trades, order book, derivatives chain | Contract-limited; entitlement checks at every consumer |
| Private financial | Broker accounts, balances, holdings, orders and P&L | Owner-scoped, encrypted, no cross-user fanout |
| User private | Watchlists, journals, strategies, saved workspaces | Tenant/user access control and user export/delete policy |
| Restricted secrets | OAuth tokens, API secrets, signing keys | Managed secret vault; never in app DB plaintext or LLM context |
| Research confidential | Unpublished strategy, private datasets, research reports | Project/user/tenant scoped; model training and sharing require policy |
| Operational sensitive | Security audit, incident logs, provider contract and licence evidence | Restricted operator/compliance roles |

### 12.2 Retention policy must be source-aware

Do not set one global retention period for all market data. For each provider/product record:
- permitted raw retention;
- normalized retention;
- derived-data retention;
- cache TTL;
- backup retention;
- model-artifact retention;
- user export rights;
- deletion/termination workflow;
- legal hold and audit retention;
- post-termination handling.

### 12.3 Deletion and correction

- User deletion must remove or anonymize personal data according to the product's legal policy.
- Provider data deletion must follow source contract and any permitted research-artifact obligations.
- Deleting a source object must identify dependent datasets, reports and models.
- A legal/data-rights event can require quarantine, access revocation, deletion or revalidation.
- Keep only the audit evidence that is legally/contractually permitted after deletion.
- Corrections must preserve history and explain which runs/models depended on the superseded version.

### 12.4 Backup and recovery

- Encrypt backups at rest and in transit.
- Isolate backup credentials from runtime credentials.
- Verify backup checksums and restore tests.
- Track provider-specific data restrictions in backup/restore policy.
- Define recovery point and recovery time objectives per data plane.
- Do not restore expired/revoked provider data into an active access path without entitlement revalidation.

---

## 13. Data governance ownership

| Role | Data responsibility |
|---|---|
| CDO — Chief Data Officer | Canonical definitions, data quality, lineage, classification and stewardship |
| CIO — Chief Investment Officer | Investment data requirements and research fitness-for-purpose |
| CRO — Chief Risk Officer | Data quality blockers that affect exposure, valuation or risk decisions |
| CCO — Chief Compliance Officer | Provider terms, data usage policy, regulatory restrictions and audit evidence |
| CTO — Chief Technology Officer | Storage, adapter, contract, reliability and migration architecture |
| CAIO — Chief AI Officer | Model-input lineage, feature schema, training eligibility and data leakage governance |
| Market Data Steward | Exchange/provider mappings, market events, calendars and correction handling |
| Research Data Steward | Dataset manifests, corporate/news revisions, point-in-time and artifact lineage |
| Broker Integration Owner | User consent, tokens, broker account mappings and reconciliation provenance |
| SRE/DataOps | Pipeline health, replay, watermark, restore, monitoring and incident response |

A role assignment does not grant universal read access. Access must still be authorized by resource scope and data classification.

---

## 14. API and event contract requirements

### 14.1 Canonical response metadata

For any market or research response, return appropriate metadata fields:

- schemaVersion;
- canonicalInstrumentId and instrumentMasterVersion;
- providerId and providerProductId;
- sourceRecordId or artifact reference;
- provenance;
- freshness and quality status;
- entitlementDecisionId and agreement reference (only safe identifiers, not contract secrets);
- exchangeTime/eventTime;
- publicationTime where relevant;
- providerTime;
- receivedAt;
- availableAt;
- processedAt;
- asOf;
- revision/correction reference;
- data delay and unit/currency.

Do not include every field on every endpoint when not applicable, but do not omit a field necessary to determine whether the value is current, permitted or reproducible.

### 14.2 Event envelope

Every internal domain event should include:
- eventId;
- eventType and schemaVersion;
- occurredAt and producedAt;
- source actor/service;
- tenant/user scope where applicable;
- canonical instrument reference where applicable;
- provider/product and entitlement decision where applicable;
- payload hash or source artifact reference;
- correlationId and causationId;
- idempotency key;
- trace context.

### 14.3 Data events (target)

- market.quote.received
- market.trade.received
- market.book.snapshot.received
- market.candle.finalized
- market.candle.corrected
- reference.instrument.created
- reference.instrument.mapping.changed
- reference.instrument.status.changed
- calendar.session.published
- corporate.action.published
- corporate.action.corrected
- fundamentals.statement.published
- fundamentals.statement.restated
- news.item.published
- news.item.corrected
- data.ingestion.started
- data.ingestion.completed
- data.ingestion.failed
- data.quality.failed
- data.entitlement.allowed
- data.entitlement.denied
- data.source.stale
- dataset.version.created
- feature.version.created

These are proposed event names; version and ownership must be standardized in the API & Event Contract Catalogue.

---

## 15. Observability and DataOps

### 15.1 Per-provider metrics

- connection state and heartbeat;
- request rate, errors, rate-limit responses and latency;
- subscription count and instrument coverage;
- reconnect attempts and duration;
- received/accepted/rejected/duplicate/out-of-order event counts;
- sequence gaps and recovery outcomes;
- last event time, last receive time and last availability time;
- stale instrument count and age distribution;
- provider contract/entitlement expiry state;
- daily usage/quota consumption.

### 15.2 Per-data-product metrics

- instrument/interval coverage;
- expected vs received bar count;
- missing timestamps and gaps;
- duplicate/conflict count;
- correction/revision count;
- data-quality score and hard-gate failures;
- source-to-ingestion and ingestion-to-availability latency;
- point-in-time query rejection count;
- artifact checksum failure count;
- storage growth and retention/deletion backlog.

### 15.3 Alerts

- no feed when market expected open;
- provider disconnect/reconnect storm;
- sequence gaps not recovered;
- symbol mapping unknown/ambiguous;
- data source stale or unexpectedly delayed;
- entitlement expired/unknown/denied;
- ingestion partially failed;
- unexpected source revision or corporate-action change;
- dataset manifest/checksum mismatch;
- feature schema incompatibility;
- point-in-time leakage test failed;
- retention/deletion deadline missed.

### 15.4 Data incident response

When source data appears incorrect:
1. Mark affected provider/product/instruments degraded or quarantined.
2. Prevent affected records from entering new recommendations/backtests.
3. Preserve raw source payload, adapter version and ingestion manifest.
4. Determine affected time range, instrument set, tenant/users and derived artifacts.
5. Recompute only after a corrected source revision and quality approval.
6. Notify affected internal owners and users where material.
7. Record root cause, correction mapping and reprocessing proof.

---

## 16. Target additive database model

This is a conceptual entity inventory for the upcoming Database & Persistence Specification. It is not a request to add every table immediately.

| Domain | Candidate models | Purpose |
|---|---|---|
| Provider registry | Provider, ProviderProduct, ProviderAdapterVersion | Identify provider and technical product |
| Agreements | ProviderAgreement, Entitlement, EntitlementRule, EntitlementDecision | Enforce contract scope |
| Instruments | Instrument, InstrumentIdentifier, InstrumentMapping, InstrumentMasterVersion | Canonical identity and history |
| Calendars | ExchangeCalendarVersion, ExchangeSession, ExchangeHoliday | Versioned market sessions |
| Corporate data | CorporateAction, FundamentalRecord, NewsEvent, MacroRelease | Effective/publication-time records |
| Ingestion | IngestionRun, IngestionBatch, IngestionCheckpoint, IngestionError | Durable run lifecycle and watermarks |
| Artifacts | RawObjectManifest, NormalizedDatasetManifest, DataQualityReport, DataCorrection | Object location, checksum and quality evidence |
| Research linkage | DatasetVersionRef, FeatureSetVersionRef, ResearchArtifactRef | Link product workflows to immutable Python artifacts |
| Governance | DataAccessAudit, DataRetentionPolicy, DataDeletionRequest | Audit and retention enforcement |
| Tenant/product | Tenant, TenantMembership, Workspace, WorkspaceDataScope | Future multi-tenant isolation |

### 16.1 Schema principles

- Foreign keys for all canonical instrument/provider/product relationships.
- Unique constraints for provider instrument mappings over their valid-time range where feasible.
- Composite uniqueness for market observations with source/product and bar semantics.
- Decimal/Numeric for monetary/account values; define currency and scale.
- Store large raw payloads and Parquet artifacts outside normal relational rows; reference by immutable manifest.
- Use JSONB only for source-specific metadata or schema-versioned payloads, not as a replacement for core relational keys.
- Add tenant scope to future shared product resources and enforce it in repositories and tests.
- Partition high-volume time-series tables only after query/volume measurements.
- Use additive migrations and dual-read/verification migration when translating current Python artifacts.

---

## 17. Migration and implementation roadmap

### Phase D0 — Data truth and safety (P0)

- Add DEMO/SYNTHETIC distinction and remove synthetic-as-historical labeling.
- Stop far-future default asOf behavior.
- Make no-data state distinct from fresh.
- Remove fixed market microstructure and OI/PCR placeholders from production feature vectors.
- Add field-level market-data provenance and source timestamps.
- Document every sample/demo source in UI and API.

**Exit:** A production path cannot mistake a generated or missing observation for licensed live/historical data.

### Phase D1 — Canonical contracts (P0/P1)

- Version the canonical market-data event, candle, instrument, corporate action and temporal contracts.
- Add exchange/provider instrument mapping contracts.
- Preserve existing Python daily OHLCV contract as a versioned legacy schema.
- Create one source-neutral adapter interface for historical and live data.
- Add explicit DataProvenance, Freshness, Quality and Entitlement types.

**Exit:** Python history and a future licensed provider can be mapped into the same canonical contract without changing research feature logic.

### Phase D2 — Entitlement and ingestion governance (P1)

- Confirm vendor and product names.
- Collect written terms and intended-use approvals.
- Build provider/product/agreement registry.
- Implement entitlement decision service.
- Add provider machine authentication and ingestion policy.
- Add durable ingestion runs, checkpoints, raw object manifests and correction references.
- Add point-in-time source revisions for fundamentals/news/corporate actions.

**Exit:** Every data path can explain which agreement permits it and what the application was allowed to do.

### Phase D3 — Storage and analytical integration (P1/P2)

- Introduce object storage for immutable artifacts.
- Migrate Python artifacts with checksums and manifest references.
- Keep PostgreSQL for transactional and metadata workloads.
- Add shared cache for current snapshots only after entitlement isolation.
- Measure tick/query volume before selecting columnar store or stream platform.

**Exit:** Research and product services can retrieve reproducible, versioned data without local-file or process-memory dependency.

### Phase D4 — Multi-tenant access and DataOps (P1/P2)

- Add tenant-aware entitlement and data-access checks.
- Add per-user broker-private partitions and caches.
- Add provider/data-product dashboards and SLOs.
- Add retention, deletion, legal-hold and restore processes.
- Implement cross-tenant and data-rights negative tests.

**Exit:** A tenant cannot observe data or derived artifacts outside its agreement and resource scope.

### Phase D5 — Advanced coverage (conditional)

- Intraday and full-depth history.
- MCX and global instruments.
- Point-in-time news/fundamentals/macroeconomic archives.
- Exchange-grade L2/microstructure datasets.
- Multi-provider reconciliation and data arbitration.
- Derived-data products for commercial users only if separately licensed.

**Exit:** Each data category has an approved source, permission, quality acceptance and reproducible archive.

---

## 18. Acceptance test matrix

| ID | Domain | Test | Expected result |
|---|---|---|---|
| DQ-001 | Source | Adapter receives malformed payload | Reject/quarantine with source/run evidence |
| DQ-002 | Identity | Same ticker appears on NSE and BSE | Resolves to distinct exchange mapping and correct canonical identity |
| DQ-003 | Identity | Derivative contract expires or lot size changes | Effective-dated mapping is used for historical as-of |
| DQ-004 | Time | Provider event timestamp has non-UTC offset | Preserved raw, normalized instant is correct |
| DQ-005 | Time | Publication time is after historical asOf | Record is not available to that historical feature/model |
| DQ-006 | Time | Missing asOf on backtest request | Request rejected; no 2099 default |
| DQ-007 | Time | Late event arrives after the historical decision | It is recorded but not inserted into prior as-of view |
| DQ-008 | Point-in-time | Corporate action became known after asOf | Prior research does not use it |
| DQ-009 | Point-in-time | Fundamental restatement arrives later | Original and restated versions remain queryable by asOf |
| DQ-010 | Market | No tick exists for instrument | Freshness is UNKNOWN/MISSING, never FRESH |
| DQ-011 | Market | Tick sequence gap is detected | Recovery or explicit gap state is recorded |
| DQ-012 | Market | Duplicate tick replay | Idempotent handling; duplicate metric increases |
| DQ-013 | Market | Stale feed after market session | Staleness reflects source/product/session policy |
| DQ-014 | Candle | Two providers give conflicting bar | Both source records retained; arbitration/reconciliation is explicit |
| DQ-015 | Candle | Corporate action correction arrives | New adjusted dataset version; old artifact unchanged |
| DQ-016 | Quality | Missing required price or invalid OHLC | Hard gate fails or record quarantined |
| DQ-017 | Quality | High quality score but entitlement expired | Access denied regardless of score |
| DQ-018 | Provenance | Synthetic fallback invoked in production | Request fails or synthetic is explicitly blocked/isolated |
| DQ-019 | Feature | Microstructure input is missing | Feature is null/unavailable; no invented spread/OI/PCR |
| DQ-020 | Feature | Feature formula changes | Feature-set version/hash changes |
| DQ-021 | Dataset | Source checksum changes | New dataset version required |
| DQ-022 | Dataset | Identical dataset rebuilt | Deterministic hash and safe no-op |
| DQ-023 | Dataset | Existing version receives different data | Conflict; never overwrite |
| DQ-024 | Entitlement | Provider allows private analysis only | Tenant/user-private use only; no SaaS display |
| DQ-025 | Entitlement | User consent enabled but provider use denied | Deny request |
| DQ-026 | Entitlement | Agreement expires while cache exists | Cache no longer served after enforcement/revocation policy |
| DQ-027 | Entitlement | Agent requests restricted source | Tool policy denies and audits |
| DQ-028 | Entitlement | Export requested from non-exportable data | Deny export or provide only approved derived output |
| DQ-029 | Tenant | User A queries User B broker snapshot | Denied; no shared cache leakage |
| DQ-030 | Storage | Object checksum fails | Artifact quarantined and research run blocked |
| DQ-031 | Storage | PostgreSQL is unavailable in production | App not-ready; no local JSON fallback |
| DQ-032 | Retention | Contract retention expires | Data is quarantined/deleted per approved policy and audit is retained only as allowed |
| DQ-033 | Calendar | Exchange publishes special session | Correct versioned session is used for bars and freshness |
| DQ-034 | Observability | Provider stops sending updates during open session | Alert fires within product-specific SLO |
| DQ-035 | Recovery | Provider outage and replay recovery | Gap recovery records event IDs and does not duplicate data |

---

## 19. Open decisions and blockers

| ID | Decision required | Why it matters | Owner / evidence required |
|---|---|---|---|
| DATA-DEC-001 | Name the primary historical data provider | Historical coverage, price, rights and research quality | Product owner + CDO; contract and sample files |
| DATA-DEC-002 | Select NSE/BSE live and historical product | Display/non-display and SaaS rights | CCO/CDO; executed agreement and source specification |
| DATA-DEC-003 | Select MCX data provider/product | Commodity coverage and derivative contract metadata | CDO; data sample, SLA and licence |
| DATA-DEC-004 | Select fundamentals/corporate provider | Point-in-time financials, filing archive and restatements | CIO/CDO; data dictionary and rights |
| DATA-DEC-005 | Select financial news/events provider | Publication archive, content display and LLM summary rights | CDO/CCO; archive sample and content licence |
| DATA-DEC-006 | Confirm data use categories for each provider | Private, display, non-display, training, derived/export | CCO; written use-case matrix |
| DATA-DEC-007 | Define initial supported exchanges/segments | Determines instrument master and data coverage | Product owner |
| DATA-DEC-008 | Choose object storage provider and region | Durability, access control, cost and vendor contract | CTO/SRE |
| DATA-DEC-009 | Define retention/deletion schedule per data product | Contract and privacy obligations | CCO/CDO |
| DATA-DEC-010 | Decide whether ClickHouse is needed | Avoid speculative infrastructure | CTO; query/volume benchmark |
| DATA-DEC-011 | Decide durable streaming technology | Need for fanout/replay/throughput | CTO/SRE; measured requirements |
| DATA-DEC-012 | Approve UTC-aware migration for future events | Avoid naive timezone ambiguity | Architecture owner; migration ADR |
| DATA-DEC-013 | Decide where canonical instrument master is owned | Avoid dual authoritative registries | CDO/CTO; Python and NestJS contract alignment |

**Current blockers:** Specific named historical/news/fundamental/MCX providers are not yet recorded in the inspected product decisions; written exchange/vendor agreements are not available in the repository; no production licensed feed implementation is evidenced.

---

## 20. External source references

Accessed/rechecked on 2026-11-30 unless otherwise stated.

1. SEBI — Policy for Sharing Data for the Purpose of Research / Analysis, Circular SEBI/HO/DEPA-II/DEPA-II_SRG/P/CIR/2024/178, 2024-12-20:  
   https://www.sebi.gov.in/legal/circulars/dec-2024/policy-for-sharing-data-for-the-purpose-of-research-analysis_90088.html
2. SEBI — Norms for sharing and usage of price data for educational purposes, circular dated 2026-05-08:  
   https://www.sebi.gov.in/sebi_data/attachdocs/may-2026/1778242522289.pdf
3. NSE — Paid Non-Display Data page, updated 2026-04-24:  
   https://www.nseindia.com/static/market-data/non-display-data
4. NSE — Non-Display Usage Policy:  
   https://nsearchives.nseindia.com/web/sites/default/files/inline-files/Non_Display_Policy.pdf
5. NSE — Data Sharing & Usage Policy:  
   https://www.nseindia.com/static/market-data/data-sharing-usage-policy
6. Upstox — API Usage Policy, current page reviewed 2026-11-30:  
   https://upstox.com/developer/api-documentation/api-usage-policy/
7. BSE — Information Products Domestic Tariff Sheet:  
   https://www.bseindia.com/downloads1/Information_Products_Pricing_Sheet.pdf
8. BSE — Self Data Feed / product access portal:  
   https://marketdata.bseindia.com/

Provider agreements and current documentation must be reviewed again at procurement and release time. The summaries above do not replace the underlying agreement.

---

## 21. Repository source references

### Existing architecture and governance documents
- [Legacy Finance-Ai Data Architecture](../DATA_ARCHITECTURE.md)
- [Legacy Finance-Ai Data Ingestion Blueprint](../DATA_INGESTION_BLUEPRINT.md)
- [Repository Baseline Audit](REPOSITORY_BASELINE_AUDIT.md)
- [Security Threat Model](SECURITY_THREAT_MODEL.md)
- [API Endpoint Audit](API_ENDPOINT_AUDIT.md)
- [Target Architecture](TARGET_ARCHITECTURE.md)
- [Research & Regulatory Baseline](RESEARCH_AND_REGULATORY_BASELINE.md)
- [Capability Register](CAPABILITY_REGISTER.md)
- [Accepted ADR-0031](../adr/ADR-0031-trader-king-platform-stack.md)

### Python research data implementation
- [Core data models](../../src/core/models.py)
- [Historical source adapter contract](../../src/data/sources/base.py)
- [Yahoo historical adapter](../../src/data/sources/yahoo.py)
- [Ingestion engine](../../src/data/engine.py)
- [Instrument registry](../../src/data/instruments.py)
- [Ingestion metadata journal](../../src/data/metadata.py)
- [Normalization](../../src/data/normalize.py)
- [Raw candle store](../../src/data/store.py)
- [Cleaning validation](../../src/cleaning/validation.py)
- [Quality scoring](../../src/cleaning/quality.py)
- [Cleaning audit trail](../../src/cleaning/audit.py)
- [Dataset metadata](../../src/dataset/metadata.py)
- [Dataset storage](../../src/dataset/storage.py)
- [Feature registry](../../src/features/registry.py)
- [Feature metadata](../../src/features/metadata.py)
- [Feature storage](../../src/features/storage.py)

### Trader King application data implementation
- [Market-data provider service](../../apps/api/src/modules/market-data/market-data-provider.service.ts)
- [Historical-data service](../../apps/api/src/modules/historical-data/historical-data.service.ts)
- [Security master service](../../apps/api/src/modules/security-master/security-master.service.ts)
- [Market calendar service](../../apps/api/src/modules/market-calendar/market-calendar.service.ts)
- [Feature engineering service](../../apps/api/src/modules/quantitative/feature-engineering.service.ts)
- [Fundamental/news/derivatives service](../../apps/api/src/modules/quantitative/fundamental-news-derivatives.service.ts)
- [Data settings contracts](../../packages/contracts/src/settings.ts)
- [Shared contract enums](../../packages/contracts/src/enums.ts)
- [Prisma schema](../../apps/api/prisma/schema.prisma)
- [Persistence types](../../apps/api/src/persistence/persistence.types.ts)

---

**Architecture conclusion:** The repository already has a disciplined daily historical research pipeline with immutable artifacts, hashes, quality reports and lineage. Trader King should extend that foundation into a provider-neutral multi-asset data platform, but must first fix synthetic-as-historical labeling, far-future asOf defaults, missing-feed semantics and placeholder features. Provider entitlements and source-specific rights must become executable policy, not a note in settings. The market-data, broker/account, research and agent planes must remain separately authorized and auditable.
