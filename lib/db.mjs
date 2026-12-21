import { neon } from "@neondatabase/serverless";

let sqlClient;

export function getSql() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  if (!sqlClient) sqlClient = neon(process.env.DATABASE_URL);
  return sqlClient;
}

export async function recordAudit(action, resourceType, resourceId, details = {}) {
  const sql = getSql();
  await sql`
    INSERT INTO audit_logs (action, resource_type, resource_id, outcome, details)
    VALUES (${action}, ${resourceType}, ${resourceId}, 'recorded', ${JSON.stringify(details)}::jsonb)
  `;
}

export async function saveOpportunity(input, result) {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO opportunities
      (name, category, target_customer, pain_points, evidence, score, status)
    VALUES
      (${input.productName.trim()}, ${input.category.trim()}, ${input.targetCustomer.trim()},
       ${JSON.stringify(input.painPoints)}::jsonb, ${JSON.stringify(result.evidence)}::jsonb,
       ${result.opportunityScore}, 'identified')
    RETURNING id, created_at
  `;
  const saved = rows[0];
  let auditLogged = false;
  try {
    await recordAudit("opportunity.analyzed", "opportunity", saved.id, {
      score: result.opportunityScore,
      evidenceCount: result.evidence.length
    });
    auditLogged = true;
  } catch {
    // Keep the saved opportunity result even if its separate audit write fails.
  }
  return { ...saved, auditLogged };
}

export async function checkDatabase() {
  const sql = getSql();
  const rows = await sql`SELECT 1 AS connected`;
  return rows[0]?.connected === 1;
}
