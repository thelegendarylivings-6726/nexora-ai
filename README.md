# NEXORA AI

A safety-first, modular AI workspace foundation.

## Foundation included
- Next.js application and health endpoint
- Provider-neutral AI configuration, disabled until deliberately configured
- Automated unit tests, lint, dependency audit and production-build checks
- Git history as a recovery point
- Human approval required before production releases

## Local development
Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

## Verification
```bash
npm test
npm run lint
npm run security:audit
npm run build
```

## Security policy
- Never commit API keys, tokens, passwords or customer data.
- Store approved secrets only as encrypted deployment environment variables.
- Do not allow an AI agent to modify production directly.
- Review changes, run tests and security checks, deploy to preview, verify, then explicitly approve production.
- Keep Git history and database backups; code rollback does not reverse database migrations.

## Not implemented yet
Live AI provider calls, authentication, database-backed audit logs, browser/computer-use agent, customer billing, autonomous product creation/sales, and verified production monitoring require separate reviewed integrations and configuration.