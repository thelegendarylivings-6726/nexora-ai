import { checkDatabase } from "../../../lib/db.mjs";

export const runtime = "nodejs";

export async function GET() {
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY);
  const ownerConfigured = Boolean(process.env.NEXORA_OWNER_KEY && process.env.NEXORA_OWNER_KEY.length >= 32);
  const cronConfigured = Boolean(process.env.CRON_SECRET && process.env.CRON_SECRET.length >= 16);
  let database = "not_configured";
  if (process.env.DATABASE_URL) {
    try { database = (await checkDatabase()) ? "connected" : "unavailable"; }
    catch { database = "unavailable"; }
  }

  const live = database === "connected";
  const ready = live && aiConfigured && ownerConfigured && cronConfigured;
  return Response.json({
    status: live ? "ok" : "degraded",
    readiness: ready ? "ready" : "configuration_required",
    service: "nexora-ai",
    timestamp: new Date().toISOString(),
    capabilities: {
      opportunityAnalysisApi: "available",
      publicGitHubResearch: "available",
      aiModel: aiConfigured ? (process.env.GEMINI_MODEL || "gemini-3.8-flash") : "not_configured",
      liveWebResearch: aiConfigured ? "Google Search grounding available" : "not_configured",
      database,
      auditLogging: live ? "available" : "unavailable",
      ownerAuthentication: ownerConfigured ? "configured" : "not_configured",
      dailyAutonomousScan: cronConfigured && aiConfigured ? "configured" : "not_configured",
      externalActions: "owner_approval_required"
    },
    note: "HTTP status reports service/database liveness. readiness becomes ready only after database, AI provider, owner authentication and cron secret are configured."
  }, { status: live ? 200 : 503 });
}
