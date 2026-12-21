# NEXORA AI — Autonomous Software Business Engine

NEXORA AI's mission is to discover software business opportunities, analyze products using public evidence, build original alternatives, prepare business models, and identify potential customers. The owner sets final prices and approves all external actions.

## Working backend features

### 1. Live public software discovery (GitHub)
- Endpoint: `GET /api/research/github?q=workflow+automation&limit=10`
- Searches public GitHub repositories without an API key.
- Returns repository name, description, stars, language, topics, license, last update and source URL.
- Limit: 1–10 results per request.
- GitHub unauthenticated search rate limits apply.
- This searches open-source repositories only; it does not discover all commercial SaaS products, company revenue or verified customer demand.

### 2. Evidence-based opportunity analysis
- Endpoint: `POST /api/opportunities/analyze`
- Capability check: `GET /api/opportunities/analyze`
- Accepts a product name/category, target customer, 1–8 pain points, and 1–10 public HTTPS evidence items.
- Returns a deterministic first-pass score, strengths, validation gaps, a product hypothesis, validation steps and business-model hypotheses.
- Input is validated; evidence URLs must use HTTPS.
- This endpoint does not browse the web, call an AI model, verify sources independently, or save results to a database.

Example request:

```json
{
  "productName": "Workflow CRM",
  "category": "Business SaaS",
  "websiteUrl": "https://example.com",
  "targetCustomer": "Small B2B sales teams with 5–30 employees",
  "painPoints": [
    "Manual spreadsheet updates are repetitive and slow",
    "Frequent duplicate records cause errors"
  ],
  "evidence": [
    {
      "sourceTitle": "Public product review",
      "sourceUrl": "https://example.org/reviews/example",
      "observation": "Reviewers report repetitive manual updates and frequent errors."
    }
  ]
}
```

## Intended end-to-end pipeline
1. Discover AI tools, SaaS and business software across industries.
2. Analyze official product pages, public docs, feature lists, pricing, public reviews and customer pain points.
3. Identify underserved needs and opportunities with evidence and source links.
4. Write original product requirements, architecture and implementation plans.
5. Build in isolated branches; run tests, dependency/security checks and preview verification.
6. Prepare a business model: target segment, value proposition, differentiation, cost assumptions, delivery plan and revenue options.
7. Find matching organizations and public professional contacts; prepare tailored sales material for owner approval.

## Non-negotiable controls
- Use public, lawful sources and respect site terms and rate limits.
- Analyze products; do not copy proprietary code, private data, trademarks, or protected designs.
- Verify claims with source links and dates. Mark uncertain claims.
- Never invent leads, contact details, market size, pricing or customer pain points.
- Never send outreach, sign contracts, charge customers, buy services or start paid APIs without owner approval.
- AI-generated code must be isolated, reviewed, tested and security-scanned before deployment.
- Production promotion requires explicit human approval.

## Remaining integrations before autonomous production use
- Persistent PostgreSQL storage, migrations and audit history.
- Broader web/SaaS research beyond public GitHub repositories, with source verification.
- AI model/provider configuration.
- Scheduled/durable job runner and retries.
- Product-spec and code-generation sandbox with security review.
- Customer/lead discovery workflow and CRM-like pipeline.
- Authentication, role-based permissions and owner approval queue.
- Verified production tests, backups, monitoring and rollback automation.

The public GitHub search and opportunity-analysis endpoints are real backend features. They are not the complete autonomous engine. No live AI model, broader web research provider, customer lead dataset or production database is currently connected. The health endpoint reports configuration presence; it does not validate credentials or call external services.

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
