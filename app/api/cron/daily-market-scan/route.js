import { runGeminiEngine } from "../../../../lib/ai-engine.mjs";
import { getSql, recordAudit } from "../../../../lib/db.mjs";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized scheduled request." }, { status: 401 });
  }
  if (!process.env.GEMINI_API_KEY) {
    return Response.json({ error: "Gemini provider is not configured." }, { status: 503 });
  }

  const runDate = new Date().toISOString().slice(0, 10);
  const sql = getSql();
  const existing = await sql`
    SELECT id FROM jobs
    WHERE job_type = 'daily_market_scan' AND payload->>'runDate' = ${runDate}
    LIMIT 1
  `;
  if (existing.length) return Response.json({ status: "already_run", jobId: existing[0].id, runDate });

  const rows = await sql`
    INSERT INTO jobs (job_type, status, payload, attempts, started_at)
    VALUES ('daily_market_scan', 'running', ${JSON.stringify({ runDate, source: "vercel_daily_schedule" })}::jsonb, 1, now())
    RETURNING id
  `;
  const jobId = rows[0].id;

  try {
    const output = await runGeminiEngine(
      "Daily global software opportunity scan for NEXORA AI. Research current public evidence from the last 30 days where possible. Identify up to five specific, underserved business workflows or software problems across industries and countries. For each, cite sources, explain the buyer and pain, existing alternatives, why current solutions are insufficient, an original product concept, MVP scope, risks, and validation experiments. Do not invent market size, revenue, pricing, or customer quotations. Clearly label hypotheses. Return only evidence-backed opportunities."
    );
    await sql`
      UPDATE jobs SET status = 'completed', result = ${JSON.stringify(output)}::jsonb, finished_at = now()
      WHERE id = ${jobId}
    `;
    try { await recordAudit("engine.daily_market_scan.completed", "job", jobId, { runDate, sourceCount: output.sources.length }); } catch {}
    return Response.json({ status: "completed", jobId, runDate, sourceCount: output.sources.length });
  } catch (error) {
    await sql`
      UPDATE jobs SET status = 'failed', result = ${JSON.stringify({ error: error.message })}::jsonb, finished_at = now()
      WHERE id = ${jobId}
    `;
    try { await recordAudit("engine.daily_market_scan.failed", "job", jobId, { runDate, error: error.message }); } catch {}
    return Response.json({ status: "failed", jobId, error: error.message }, { status: 502 });
  }
}
