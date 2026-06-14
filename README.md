# LAAM — Purchase Confidence (Take-home Assessment)

A small full-stack slice that helps a customer buy with confidence: a single
**Suitability Score (0–100)** with a transparent breakdown (stock / delivery / availability)
plus ranked alternatives, so shoppers can resolve "is my size available, will it arrive on
time, is there something better?" without dropping off.

```
LAAM-takehome-assesment/
├── laam-backend/    # NestJS + TypeScript API (mock JSON)  → http://localhost:3001
└── laam-frontend/   # Next.js + Tailwind single page       → http://localhost:3000
```

## 📖 Full documentation

The complete write-up — problem understanding, scope, user flow, technical approach, data
model, scoring model, tests, tradeoffs, future improvements, and AI usage — is the single
combined README in the backend folder:

➡️ **[`laam-backend/README.md`](./laam-backend/README.md)**

The full per-prompt AI audit trail is in
**[`laam-backend/AI_AUDIT_TRAIL.md`](./laam-backend/AI_AUDIT_TRAIL.md)**.

## Quick start

Requires Node.js 20+. Start the backend first (CORS is enabled for the frontend).

```bash
# Terminal 1 — backend
cd laam-backend
npm install
npm run start:dev        # http://localhost:3001  (routes under /api)

# Terminal 2 — frontend
cd laam-frontend
npm install
npm run dev              # http://localhost:3000
```

Then open **http://localhost:3000**. On product 1, try size **M** (out of stock → score
suppressed, alternatives surface) vs **L** (in stock → score 85).
