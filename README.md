# NEXORA AI — Autonomous Software Business Engine

NEXORA AI is an evidence-led software opportunity research and product planning engine. It searches current public web information, analyzes business problems, proposes original software products, and stores research runs in Neon PostgreSQL. The owner controls final pricing and approves every external action.

## Implemented capabilities

### Public discovery
- `GET /api/research/github?q=workflow+automation&limit=10` searches public GitHub repositories without an API key.
- Returns repository name, description, stars, language, topics, license, last update and source URL.
- GitHub unauthenticated search rate limits apply. This is not a complete commercial SaaS directory.

### Evidence-based opportunity assessment
- `POST /api/opportunities/analyze` accepts a product, customer segment, pain points and public HTTPS evidence.
- Produces a deterministic first-pass score, validation gaps, product hypothesis and business-model hypotheses.
- Saves successful analyses to Neon and records audit events when the database is available.
- It does not claim user-supplied evidence has been independently verified.

### Gemini research engine
- Owner console: `/engine`
- API: `POST /api/engine/run`
- Status: `GET /api/engine/status`
- Uses Gemini 3.8 Flash with Google Search grounding for current public research and source metadata.
- Stores completed and failed runs in the Neon `jobs` table and writes audit events.
- Owner endpoints require `Authorization: Bearer <NEXORA_OWNER_KEY>`.
- The owner key is held in page memory only; it is not saved to browser storage.

### Daily autonomous market scan
- Vercel cron: `/api/cron/daily-market-scan`
- Schedule: daily at 03:00 UTC (08:30 India time), with Vercel Hobby's scheduling jitter.
- Protected by `CRON_SECRET`; the same random secret can be used for `NEXORA_OWNER_KEY` and `CRON_SECRET`.
- Idempotent per UTC date and stores results in the jobs table.
- Vercel Hobby cron runs at most once per day; this is not a continuous 24/7 worker.

### Database and audit
Neon PostgreSQL stores opportunities, products, customers, jobs, approval requests, research sources and audit logs. The health endpoint runs a read-only database probe. Analysis/job results and audit events are persisted independently so a failed audit insert does not discard a saved result.

## Required free-tier configuration

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Keep the Google project on the Free tier and do not attach a billing account. Google currently lists Gemini 3.8 Flash as available on the Free tier and includes 5,000 monthly Google Search grounding requests shared across Gemini 3+ models; quotas can change. If the free quota is exhausted, requests should fail rather than be upgraded to a paid tier.
3. In Vercel Project Settings → Environment Variables, add these encrypted variables to Production, Preview and Development:
   - `GEMINI_API_KEY`: your Google AI Studio key.
   - `GEMINI_MODEL`: `gemini-3.8-flash`.
   - `NEXORA_OWNER_KEY`: a randomly generated secret of at least 32 characters.
   - `CRON_SECRET`: the same random secret value as `NEXORA_OWNER_KEY`.
4. Redeploy after changing environment variables.

Never put real secrets in GitHub, source files, screenshots or chat messages. Do not link billing or enable paid APIs without owner approval.

## Safety boundaries
- Public and lawful sources only; respect website terms and rate limits.
- No copying proprietary code, private data, protected branding or designs.
- No invented leads, quotes, market sizes, prices or customer pain points.
- No outbound messages, purchases, paid service activation, contracts, customer charges or production code changes without owner approval.
- AI-generated code must be built in an isolated branch, reviewed, tested and security-scanned before any deployment.
- Production deployment and remediation remain human-approved.

## Quality checks
```bash
npm install
npm test
npm run lint
npm run security:audit
npm run build
```

A READY Vercel deployment confirms the web build was deployed, not that every provider credential, scheduled task, or end-to-end business workflow has been exercised. Use `/api/health` and the owner console to verify live configuration and behavior.
