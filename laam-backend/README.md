# LAAM — Purchase Confidence (Suitability Score)

> Engineering take-home. **Backend:** NestJS + TypeScript over mock JSON.
> **Frontend:** Next.js + Tailwind (single page).
>
> This is the **single combined README** for both projects — `laam-backend/` (this folder)
> and the sibling `laam-frontend/`. The full chronological log of every AI-driven action is
> in [`AI_AUDIT_TRAIL.md`](./AI_AUDIT_TRAIL.md).

---

## 1. Problem Understanding

LAAM is a marketplace for South Asian fashion. Customers browse many similar-looking
products across brands, sizes, prices, delivery timelines, and stock. The recurring
friction:

> "I like a product, but I'm not fully confident whether it's available in my size,
> whether it can arrive on time, whether the price is final, or whether there are better
> alternatives."

I interpreted the core pain point as **decision paralysis at the product detail page** —
customers drop off not because the product is bad, but because they face several
simultaneous uncertainties and can't resolve them quickly. The ones I chose to solve:

1. **Is my size actually available?**
2. **Will it arrive on time?**
3. **Is there something better if it isn't?**

**The solution** collapses these into a single **Suitability Score (0–100)** that tells the
customer how suitable *this* product is for *them*, *right now* — with a **transparent
breakdown** so they trust the number instead of seeing a black box. The score recalculates
whenever the customer changes size, and when it's dragged down (e.g. out of stock) we surface
**ranked alternatives**.

**Why a single, transparent score**

- A single number resolves paralysis: a fast, comparable verdict.
- A breakdown earns trust: every point is attributable to a concrete signal (stock,
  delivery, availability), and when the score is low we say *why* and offer alternatives.

The goal is not to add more information to a crowded page — it's to **reduce confusion
between picking different SKUs** by turning scattered signals into one honest answer.

### How the solution maps to the customer's questions

The brief lists five questions a customer needs answered to buy with confidence. This is the
**small but meaningful slice** I chose, and how each is addressed for the **Pakistani
e-commerce context**:

| Customer question (from the brief) | How the solution answers it |
|---|---|
| Is this product available *for me*? | Stock + Availability signals; if the chosen size is out of stock the score is suppressed and alternatives surface. |
| Is my preferred size in stock? | Per-size inventory drives the **Stock** signal (40 pts) and the size selector marks out-of-stock sizes. |
| What will I actually pay? | **Deliberately skipped for this slice.** The price is shown as-is; a *trustworthy* cost-confidence signal needs data we don't have. My future approach is to navigate the true *landed cost* by examining **pricing trends + delivery-fee trends + fulfilment-fee trends** (not just sticker price) — served by a dedicated **Price Service** in the production design (§8). Scoring price without that would mislead. |
| Can I trust the delivery promise? | The **Delivery** signal (30 pts) rewards faster/express delivery and the ETA is shown. This is weighted high on purpose: late-delivery distrust is the most *emotional* friction in Pakistani e-commerce. |
| Are there similar alternatives if it's not suitable? | Ranked **alternatives** — same requested size, in stock, ordered by their own suitability. |

So three of the five questions are answered directly in the score (size/availability,
delivery, alternatives), price is a deliberate, justified deferral, and "available for me" is
the headline the score exists to answer. The weighting itself is a market judgment: **stock is
the hard blocker and delivery is the emotional one** — the two things a Pakistani online
shopper is least confident about.

> Price confidence was deliberately **left out** of the score — a trustworthy price signal
> needs real price-history data we don't have. See §2.

---

## 2. Scope

### What I built

| Feature | Layer |
|---|---|
| Product detail page with size selection | Frontend |
| Suitability score recalculated on size change | Frontend + API |
| Score breakdown (stock, delivery, availability) | API |
| Alternatives ranked by suitability score for the same size | API |
| Out-of-stock awareness (score suppressed when unavailable) | API + Frontend |
| Clean REST API with the repository pattern + SOLID boundaries | Backend |

### What I intentionally did **not** build

| Not built | Why |
|---|---|
| Auth / sessions | Out of scope for the pain point |
| Cart / Checkout | Different problem domain |
| Price signal | Needs real price-history data |
| Search / Browse | Entry point assumed from elsewhere |
| Pagination | 3 hardcoded alternatives is sufficient |
| Frontend routing / multi-page | Single page keeps focus on the confidence experience |
| Persistence / DB, caching, events, monitoring | Production concerns — see §8 |

> These are deliberate tradeoffs given the **3–4 hour** time box, not oversights.

**Where the time went.** I invested more in the **backend** than the frontend — that's where
the real opportunity to solve the business problem lives (the scoring model, the
signal/scorer design, clean REST + DTO boundaries). The frontend is a single, focused page
that demonstrates the experience end to end rather than a full storefront.

---

## 3. User Flow

```
Discover (entry assumed)
   │  customer lands on a product detail page (no browse/search built — see §2)
   ▼
View product
   │  image, brand, name, price, description, delivery tiers
   ▼
Pick a size                       ← out-of-stock sizes are marked
   │
   ▼
Suitability Score recalculates    ← GET /products/:id/suitability?size=
   │  0–100 + transparent breakdown (stock / delivery / availability + reasons)
   │
   ├── size IN stock  → score shown (e.g. 85 "Strong match") → confident to proceed
   │
   └── size OUT of stock → no score (it'd be misleading) → "see alternatives"
                          │
                          ▼
                 Ranked alternatives           ← GET /products/:id/alternatives?size=
                   in the SAME size, in stock, best suitability first
                          │
                          ▼
                 Select the best-suited one    ← becomes the active product (in-place,
                                                  no navigation) → decide with confidence
```

The whole loop is one page: changing size or selecting an alternative just re-fetches and
re-renders. That's the "reduce decision paralysis" experience in practice.

---

## 4. Technical Approach

```
Next.js + Tailwind (single page: product + confidence panel + alternatives)
            │  HTTP (fetch)
            ▼
NestJS API  ──►  Suitability scoring (signal scorers)  ◄── mock JSON catalog / inventory / delivery
```

### Frontend structure (`laam-frontend/`)

```
app/
  layout.tsx            # metadata + fonts
  page.tsx              # the single page: state + data fetching + layout
components/
  SizeSelector.tsx      # size buttons (marks out-of-stock)
  SuitabilityPanel.tsx  # score ring + colour-coded breakdown bars; OOS state
  AlternativeCard.tsx   # ranked alternative with its score badge
lib/
  api.ts                # envelope-aware fetch wrappers
  endpoints.ts          # single place that defines API paths (easy to extend)
  types.ts              # response types mirroring the backend
  score.ts              # score → colour/label tone + PKR formatting
```

The page (a client component) holds `productId`, `size`, and the fetched
product/suitability/alternatives. Selecting an alternative swaps `productId` in state — no
routing. The score **colour band** (Strong/Fair/Weak) is a frontend-only display concern;
the backend returns just the number + breakdown.

### Backend / API structure (`laam-backend/`)

```
src/
  modules/
    product/      entity, JSON repository, service, controller (GET /products/:id)
    stock/        StockService + StockDto (per-size stock status)
    suitability/  SuitabilityService + ISignalScorer scorers + controller
    alternative/  AlternativeService + controller
  common/         response interceptor, exception filter, exceptions, SizeQueryDto
  data/products.json
```

Each module owns a thin controller with a distinct prefix
(`@Controller('products')`, `@Controller('products/:id/suitability')`,
`@Controller('products/:id/alternatives')`). **Controllers only validate + delegate**;
orchestration (fetch → score → rank) lives in services. The module graph is **acyclic**
(`Alternative → Suitability → Product`, `Suitability → Stock`) with no `forwardRef`.

**SOLID** (the minimum bar for readable, change-friendly code):
- **S** — one concern per service (product data / stock / scoring / alternatives).
- **O** — each signal is its own `ISignalScorer<TInput>`; adding a `RatingScorer` is a
  localised change, not a rewrite of the scoring logic.
- **L** — repositories/services sit behind interfaces; `JsonProductRepository` can be swapped
  for a `PostgresProductRepository` with no caller changes.
- **I** — each service depends only on the narrow interface it needs; no `IEverythingService`.
- **D** — controllers/services depend on interfaces + DI tokens, never concrete classes.

### Data model

The catalog lives in `src/data/products.json` (8 products), read once at startup by
`JsonProductRepository`, which hydrates each row into a `Product` instance.

```
Product
├── id, name, brand, category, description
├── basePrice
├── images: string[]
├── variants: Variant[]          // { id, size, stock }  — per-size inventory
├── delivery: Delivery           // { standard, express } each a DeliveryOption { days, price }
└── similarProductIds: string[]  // explicit "alternatives pool"
```

Access is via the **repository pattern** behind `IProductRepository` (`findById`,
`findByIds`, `findByCategory`); `ProductService` adds domain rules (404 on missing, de-dupe +
order-preserving multi-fetch, case-insensitive category).

### Scoring model

The score (max 100) is the sum of three signals for a given `(product, size)`:

| Signal (max) | Tier | Points |
|---|---|---|
| **Stock** (40) | quantity > 5 | 40 |
| | quantity 2–5 (low) | 25 |
| | quantity = 1 (urgent) | 10 |
| | out of stock | 0 |
| **Delivery** (30) | express ≤ 2 days | 30 |
| | ≤ 3 days | 25 |
| | ≤ 5 days | 15 |
| | > 5 days | 5 |
| **Availability** (30) | 4+ sizes in stock | 30 |
| | 2–3 sizes in stock | 15 |
| | only 1 size | 5 |

**Why these weights** (centered on the Pakistani e-commerce consumer):
- **Stock (40)** — the hard blocker; if the size is out, nothing else matters.
- **Delivery (30)** — time is the most *emotional* signal here; distrust of late delivery is high.
- **Availability (30)** — if only one size is left, the product has fragile stock → risk.

> Thresholds are hardcoded for this assessment; in production they become dynamic
> per-market / per-category settings.

### API

All routes are under the prefix **`/api`**; every response uses a consistent envelope.

Success:
```json
{ "success": true, "data": { }, "timestamp": "2024-01-01T00:00:00Z" }
```
Error:
```json
{ "success": false, "error": { "code": "PRODUCT_NOT_FOUND", "message": "..." } }
```

| Method | Path | Returns |
|---|---|---|
| `GET` | `/products/:id` | `ProductResponseDto` (variants + delivery; hides internal ids) |
| `GET` | `/products/:id/suitability?size=M` | score + breakdown + reasons + `available` flag |
| `GET` | `/products/:id/alternatives?size=M` | up to 3 same-size, in-stock alternatives, ranked desc |

- **`available` flag:** when the chosen size is out of stock the score is moot — the response
  carries `available: false` and the frontend shows an "out of stock, see alternatives" state
  instead of a misleading number. (The `score` stays a non-nullable `number` so the contract
  doesn't force null-checks on every consumer.)
- **Validation:** `size` is validated by a global `ValidationPipe` + `SizeQueryDto` — trimmed,
  upper-cased, then checked against `XS/S/M/L/XL`.

**Error codes**

| Code | HTTP | When |
|---|---|---|
| `VALIDATION_ERROR` | 400 | `size` missing, empty, or not one of `XS/S/M/L/XL` |
| `INVALID_SIZE` | 400 | a valid size the specific product doesn't carry |
| `PRODUCT_NOT_FOUND` | 404 | no product with that id |

### Response DTOs vs interfaces (a deliberate split)

Every controller returns a **class DTO**, never a domain entity (`ProductResponseDto`,
`SuitabilityResult`, `AlternativeResult`). Classes are used for DTOs because the value is
*runtime* (decorators, mapping constructors, serialization) — not "extendability". The **DI
contracts** (`IProductService`, `IProductRepository`, `ISignalScorer`, …) stay **interfaces**:
that's the dependency-inversion boundary with swappable implementations.

### Key decisions & assumptions

- **Mock JSON + in-memory repository** behind an interface — fast to build, trivial to swap
  for a DB later (LSP).
- **Strategy pattern for scoring** — signals are independent, testable units.
- **Per-module thin controllers** — avoids a single fat controller *and* a circular module
  dependency (no `forwardRef`).
- **Assumptions:** the entry point to a product is assumed (no browse/search); delivery is
  taken from the product (no location input); sizes are `XS–XL`; one currency (PKR); no auth
  or sessions.

---

## 5. How to Run

**Prerequisites:** Node.js 20+ and npm. No database or external services.

### From a fresh clone (one repo with both folders)

The submission is a single repository containing both apps side by side:

```
laam/
├── laam-backend/      # NestJS API
└── laam-frontend/     # Next.js single page
```

```bash
git clone <repo-url> laam
cd laam

# Terminal 1 — backend (start this first; CORS is enabled for the frontend)
cd laam-backend
npm install
npm run start:dev          # → http://localhost:3001  (routes under /api)

# Terminal 2 — frontend
cd laam-frontend
npm install
npm run dev                # → http://localhost:3000
```

Then open **http://localhost:3000**. (Each app is self-contained with its own
`package.json`; install in each once.)

### Per-app reference

**Backend** (`laam-backend/`)
```bash
npm install
npm run start:dev          # http://localhost:3001  (routes under /api)
# other modes: npm run start | npm run build | npm run start:prod
```

**Frontend** (`laam-frontend/`) — start the backend first (CORS is enabled)
```bash
cd ../laam-frontend
npm install
npm run dev                # http://localhost:3000
```
API base URL comes from `NEXT_PUBLIC_API_BASE_URL` (`.env.local`), defaulting to
`http://localhost:3001/api`.

**Smoke-test the API**
```bash
curl http://localhost:3001/api/products/1
curl "http://localhost:3001/api/products/1/suitability?size=L"   # in stock → score
curl "http://localhost:3001/api/products/1/suitability?size=M"   # out of stock → available:false
curl "http://localhost:3001/api/products/1/alternatives?size=L"
```
Seed catalog: **8 products** (ids `1`–`8`), linked by `similarProductIds`. In the browser,
on product 1 try **M** (out of stock → alternatives surface) vs **L** (in stock → score 85).

---

## 6. Tests

**No automated tests are included, given the 3–4 hour time box.** This is the plan I drafted,
ordered by priority (risk × blast radius) — what I'd test first and why.

**Priority 1 — `SuitabilityService`** (a bug here affects *every* interaction):
returns 0 when out of stock · returns 100 for a perfect product · never below 0 / above 100 ·
correct band for each score range · handles a product with no variants.

**Priority 2 — `AlternativeService`:** excludes the current product · sorted by score
descending · empty array when no alternatives exist · scores for the correct requested size.

I would start with `SuitabilityService` because it is the heart of the feature and pure
(easy to unit-test exhaustively with table-driven cases), then `AlternativeService`, then an
e2e pass over the three endpoints (envelope shape + the error codes).

---

## 7. Tradeoffs (because of the 3–4 hour limit)

- **Mock JSON instead of a database** — kept the focus on the scoring logic and API design;
  the repository interface means a real DB is a drop-in later.
- **No tests written** — documented a prioritized plan (§6) instead; the pure scoring design
  is built to be test-friendly.
- **Single-page frontend, no routing** — demonstrates the experience without spending the
  budget on navigation/listing.
- **Curated `similarProductIds`** instead of a real similarity engine.
- **Hardcoded scoring thresholds** instead of dynamic config.
- **Price signal dropped** — would be misleading without real price history.
- **More effort on backend than frontend** — that's where the business-problem opportunity is.
- **Single synchronous app instead of distributed services** — the production design (§8) is
  event-driven microservices (Product / Stock / Delivery / Price / Suitability behind an API
  Gateway, kept in sync via a message broker + queues). For a 3–4 hour slice I collapsed those
  into one NestJS app with module boundaries that mirror the eventual service boundaries, so
  the split is a refactor, not a redesign. Scoring is computed per request rather than cached
  or precomputed from events.

---

## 8. Future Improvements

Prioritised from the design doc:

| Improvement | Why |
|---|---|
| Add a cost/price signal | Answers the **skipped** "What will I actually pay?" — navigate true *landed cost* via pricing-trend + delivery-fee-trend + fulfilment-fee-trend analysis, not just sticker price |
| Personalise by user | Past size, location, and purchase history boost the relevant signals |
| A/B test score weights | Optimise the weights against real conversion-rate data |
| Redis cache on score | 30s TTL tied to stock updates — suitability is compute-heavy |
| Elasticsearch alternatives | Vector similarity search, not just a curated/category filter |
| Real courier API | TCS / Leopards / Trax integration for live delivery estimates |
| PostgreSQL + migrations | Production data layer — the repository swap is already prepared |
| Score trend | *"Score improved since yesterday"* — builds urgency and trust |
| Tests | Full unit + integration coverage |

Mapped to infrastructure, each "Today" choice sits behind an interface, so the move is a swap,
not a rewrite:

| Concern | Today | Production |
|---|---|---|
| Data source | JSON files | PostgreSQL |
| Repository | `JsonProductRepository` | `PostgresProductRepository` |
| Caching | None | Redis |
| Stock updates | Static | SNS / SQS events |
| Alternatives | Curated `similarProductIds` | Elasticsearch similarity |
| Suitability score | Per request | Redis cached ~30s |
| Delivery estimate | Mock days | Courier API (location-aware) |
| Auth | None | JWT + API Gateway |
| Monitoring | None | Datadog / Sentry |

### Target production architecture

![Production architecture — CDN and API Gateway in front of per-domain services, kept in sync by a message broker and SQS queues](./docs/production-architecture.png)

The diagram is the system this slice is a seed of. Reading it top to bottom:

- **CDN (CloudFront) + API Gateway** — the edge handles caching of static/product reads, plus
  **rate limiting, auth, and routing** (the auth we skipped here lives at the gateway).
- **Per-domain services** — `Product`, `Stock`, `Delivery`, `Price`, and `Suitability` become
  independent services. They line up 1:1 with the **modules** in this repo, which is why the
  split is a refactor rather than a rewrite. Notably, **`Price Service` is first-class in
  production** — that's where the price-confidence signal we deferred (§1/§2) would live once
  real price history exists.
- **Suitability Service** stays an aggregator: instead of reading other modules in-process, it
  consumes their data/events and serves the score (cached ~30s).

#### Events (why event-driven)

In this slice, stock/price/product data is static JSON read synchronously. In production the
services stay consistent through an **event bus (SNS / RabbitMQ)** with per-event **SQS**
queues that downstream consumers drain independently:

| Event | Emitted when | Consumed to |
|---|---|---|
| `Stock.Updated` | inventory changes (sale, restock, sync) | refresh stock/availability so scores reflect reality fast |
| `order.placed` | a customer checks out | decrement stock, trigger downstream fulfilment |
| `product.updated` | catalog/price/metadata changes | invalidate caches and re-index alternatives |

The payoff: stock and price corrections **propagate asynchronously** instead of every read
hitting every service, suitability can be **precomputed/cached** off these events rather than
recomputed per request, and a slow/failed consumer (e.g. re-indexing) doesn't block the read
path. That decoupling is exactly what a marketplace with frequently-changing stock and prices
needs — and what made stock/delivery the right signals to lead with.

---

## 9. AI Usage

This project was built with **agentic development** — AI wrote the code; I (the developer)
drove scope, architecture, the scoring model, the data, and reviewed/corrected every step.

- **AI tool:** Claude Code (Anthropic), model Opus 4.8.
- **What AI helped with:** scaffolding (NestJS, Next.js), implementing modules / scorers /
  DTOs / the frontend, wiring DI, and maintaining this README + the audit trail.
- **What I reviewed / changed manually:** I set the scope and product framing, supplied the
  scoring model and the mock data, chose the architecture at decision points (e.g. per-module
  controllers over `forwardRef`), and caught/queued the revisions.

**One concrete correction (headline example):** while testing, I passed an *invalid* size
value (`?size=XYZ`) and the alternatives endpoint returned an empty list with `200` instead
of an error. The AI's `SizeQueryDto` only checked the value was a non-empty string. I had it
fix the validation to constrain `size` to the real set (`@IsIn` over `XS/S/M/L/XL`, plus trim
+ upper-case), so unknown values are now rejected as `VALIDATION_ERROR` on every endpoint.

**Where I corrected, rejected, or improved the AI's output (full set):**

- **Rejected premature implementation** — the AI started writing domain modules (and a mock
  catalog) before we'd agreed the approach; I stopped it and had it only verify the app boots.
- **Rejected a premature data model** — when it generated its own `products.json`, I had it
  revert to scaffolding and use *my* JSON shape instead.
- **Rejected over-abstraction** — it introduced a `ScorerContext` object to pass into the
  scorers; I called it overkill and had it simplify to direct, typed arguments.
- **Corrected to spec** — I had it align `StockDto`'s thresholds to the README scoring ladder
  (removing a low/urgent overlap) so the model has one source of truth.
- **Corrected a real bug** — the invalid-`size` validation gap above.
- **Improved on its naming** — I disliked two controllers both declaring
  `@Controller('products')`; it proposed putting the id in each controller's prefix, which
  removed the collision *and* kept the documented URLs.
- **Drove an architecture decision** — when keeping controllers thin risked a circular module
  dependency, the AI surfaced three options and I chose **controllers per module** (no
  `forwardRef`).
- **Refined a contract decision** — I rejected nulling the `score` when out of stock (a
  nullable field invites consumer errors) in favour of the separate `available` flag.
- **Made it reframe its own reasoning** — on the `Delivery` class I asked its opinion; it
  pushed back on my "named fields are more extendable" framing and correctly recast it as a
  *type-safety* decision, which I accepted.
- **Enforced style** — I had it strip explanatory code comments (self-documenting code; any
  rationale goes in this README) and maintain the audit trail after every prompt.

> The complete, timestamped, per-prompt log of AI activity is in
> [`AI_AUDIT_TRAIL.md`](./AI_AUDIT_TRAIL.md).
