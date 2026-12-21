import { isOwnerRequest } from "../../../../lib/auth.mjs";
import { getSql, checkDatabase } from "../../../../lib/db.mjs";

export const runtime = "nodejs";

export async function GET(request) {
  if (!process.env.NEXORA_OWNER_KEY) return Response.json({ error: "Owner access is not configured." }, { status: 503 });
  if (!isOwnerRequest(request)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  let database = "unavailable";
  let jobs = { queued: 0, running: 0, completed: 0, failed: 0 };
  try {
    database = (await checkDatabase()) ? "connected" : "unavailable";
    const sql = getSql();
    const rows = await sql`SELECT status, count(*)::int AS count FROM jobs GROUP BY status`;
    for (const row of rows) if (Object.hasOwn(jobs, row.status)) jobs[row.status] = row.count;
  } catch {}
  return Response.json({
    service: "NEXORA AI Autonomous Engine",
    database,
    aiProvider: process.env.GEMINI_API_KEY ? "configured" : "not_configured",
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    liveSearch: process.env.GEMINI_API_KEY ? "Google Search grounding enabled on engine runs" : "not_configured",
    jobs,
    ownerAuthentication: "enabled",
    externalActions: "approval_required"
  });
}
