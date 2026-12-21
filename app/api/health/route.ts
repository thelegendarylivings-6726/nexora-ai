import { checkDatabase } from "../../../lib/db.mjs";

export const runtime = "nodejs";

export async function GET() {
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY);
  const cronConfigured = Boolean(process.env.CRON_SECRET);
  let database = "not_configured";
  if (process.env.DATABASE_URL) {
    try { database = (await checkDatabase()) ? "connected" : "unavailable"; }
    catch { database = "unavailable"; }
  }

  const healthy = database === "connected";
  return Response.json({
    status: healthy ? "ok" : "degraded",
    service: "nexora-ai",
    timestamp: new Date().toISOString(),
    capabilities: {
      opportunityAnalysisApi: "available",
      publicGitHubResearch: "available",
      aiModel: aiConfigured ? (process.env.GEMINI_MODEL || "gemini-3.8-flash") : "not_configured",
      liveWebResearch: aiConfigured ? "Google Search grounding available" : "not_configured",
      database,
      auditLogging: database === "connected" ? "available" : "unavailable",
      ownerAuthentication: process.env.NEXORA_OWNER_KEY ? "configured" : "not_configured",
      dailyAutonomousScan: cronConfigured && aiConfigured ? "configured" : "not_configured",
      externalActions: "owner_approval_required"
    },
    note: "Database status is checked with a read-only SELECT 1. Provider configuration indicates environment presence, not a live model call."
  }, { status: healthy ? 200 : 503 });
}
