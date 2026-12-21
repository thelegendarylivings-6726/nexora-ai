# NEXORA AI — Autonomous Software Business Engine

NEXORA AI's primary mission is to discover software business opportunities, understand existing products using public evidence, build original alternatives, prepare business models, and identify potential customers.

## Operating pipeline
1. Discover AI tools, SaaS and business software across industries.
2. Analyze official product pages, public docs, feature lists, pricing, public reviews and customer pain points.
3. Identify underserved needs and opportunities with evidence and source links.
4. Write original product requirements, architecture and implementation plans.
5. Build in isolated branches; run tests, dependency/security checks and preview verification.
6. Prepare a business model: target segment, value proposition, differentiation, cost assumptions, delivery plan and revenue options. The owner sets the final price.
7. Find matching organizations and public professional contacts; prepare tailored sales material for owner approval.

## Non-negotiable controls
- Use public, lawful sources and respect site terms and rate limits.
- Analyze products; do not copy proprietary code, private data, trademarks, or protected designs.
- Verify claims with source links and dates. Mark uncertain claims.
- Never invent leads, contact details, market size, pricing or customer pain points.
- Never send outreach, sign contracts, charge customers, buy services or start paid APIs without owner approval.
- AI-generated code must be isolated, reviewed, tested and security-scanned before deployment.
- Production promotion requires explicit human approval. Keep rollback and recovery procedures.

## Current implementation status
- Next.js dashboard describing the software-business pipeline.
- Health endpoint.
- GitHub Actions quality/security workflow scaffold.
- Vercel project linked to this repository.

## Still required for a working autonomous backend
- Durable database and audit history.
- Research/search provider integration and scheduled job runner.
- Evidence/source storage, deduplication and opportunity scoring.
- Product-spec and code-generation sandbox.
- Customer/lead discovery data workflow and CRM-like pipeline.
- Authentication, role-based permissions and owner approval queue.
- Verified tests, deployment health checks, backup and rollback automation.

No live research provider, AI model, lead dataset or production database is currently connected. The dashboard is a foundation, not proof that the full autonomous pipeline is already running.

## Local development
Requires Node.js 20+.

```bash
npm install
npm run dev
```

## Quality checks
```bash
npm test
npm run lint
npm run security:audit
npm run build
```
