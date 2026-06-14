# LAAM — Purchase Confidence (Frontend)

Next.js (App Router) + Tailwind frontend for the LAAM Suitability Score feature — a
**single page, no routing**.

📄 **The full project documentation (problem, scope, user flow, technical approach, how to
run, tests, tradeoffs, future improvements, AI usage) lives in the single combined README:**
[`../laam-backend/README.md`](../laam-backend/README.md).

## Quick start

```bash
# 1. start the backend first (../laam-backend): npm run start:dev  → http://localhost:3001
# 2. then here:
npm install
npm run dev        # http://localhost:3000
```

Requires Node.js 20+ and the backend running. API base URL is `NEXT_PUBLIC_API_BASE_URL`
(`.env.local`), defaulting to `http://localhost:3001/api`.

## Structure

```
app/page.tsx           # the single page: state + data fetching + layout
components/            # SizeSelector, SuitabilityPanel, AlternativeCard
lib/                   # api.ts, endpoints.ts, types.ts, score.ts
```
