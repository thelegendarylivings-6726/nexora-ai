import { isOwnerRequest } from "../../../../lib/auth.mjs";
import { runGeminiEngine } from "../../../../lib/ai-engine.mjs";
import { getSql, recordAudit } from "../../../../lib/db.mjs";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request) {
  if (!process.env.NEXORA_OWNER_KEY) {
    return Response.json({ error: "Owner access is not configured. Add NEXORA_OWNER_KEY in Vercel Environment Variables." }, { status: 503 });
  }
  if (!isOwnerRequest(request)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  if (!process.env.GEMINI_API_KEY) {
    return Response.json({ error: "AI provider is not connected. Add a Gemini API key as GEMINI_API_KEY in Vercel." }, { status: 503 });
  }

  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Send valid JSON." }, { status: 400 }); }
  const brief = typeof body?.brief === "string" ? body.brief.trim() : "";
  if (brief.length < 10 || brief.length > 4000) {
    return Response.json({ error: "brief must contain 10–4000 characters." }, { status: 400 });
  }

  const sql = getSql();
  let job;
  try {
    const usage = await sql`
      SELECT count(*)::int AS count
      FROM jobs
      WHERE job_type = 'autonomous_research_analysis'
        AND created_at >= date_trunc('day', now())
    `;
    if ((usage[0]?.count || 0) >= 5) {
      return Response.json({ error: "Daily free-tier safety limit reached (5 research runs). Try again tomorrow." }, { status: 429 });
    }
    const rows = await sql`
      INSERT INTO jobs (job_type, status, payload, attempts, started_at)
      VALUES ('autonomous_research_analysis', 'running', ${JSON.stringify({ brief })}::jsonb, 1, now())
      RETURNING id, created_at
    `;
    job = rows[0];
  } catch {
    return Response.json({ error: "Database is unavailable; the task was not started." }, { status: 503 });
  }

  try {
    const output = await runGeminiEngine(brief);
    await sql`
      UPDATE jobs
      SET status = 'completed', result = ${JSON.stringify(output)}::jsonb, finished_at = now()
      WHERE id = ${job.id}
    `;
    try {
      await recordAudit("engine.analysis.completed", "job", job.id, {
        model: output.model,
        sourceCount: output.sources.length,
        queryCount: output.queries.length
      });
    } catch {}
    return Response.json({ status: "completed", jobId: job.id, ...output });
  } catch (error) {
    await sql`
      UPDATE jobs
      SET status = 'failed', result = ${JSON.stringify({ error: error.message })}::jsonb, finished_at = now()
      WHERE id = ${job.id}
    `;
    try { await recordAudit("engine.analysis.failed", "job", job.id, { error: error.message }); } catch {}
    return Response.json({ status: "failed", jobId: job.id, error: error.message }, { status: 502 });
  }
}
