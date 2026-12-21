import { checkDatabase } from "../../../lib/db.mjs";

export const runtime = "nodejs";

export async function GET() {
  const aiConfigured = Boolean(process.env.AI_PROVIDER && process.env.AI_API_KEY);
  const researchConfigured = Boolean(process.env.RESEARCH_API_URL && process.env.RESEARCH_API_KEY);
  let database = "not_configured";
  if (process.env.DATABASE_URL) {
    try {
      database = (await checkDatabase()) ? "connected" : "unavailable";
    } catch {
      database = "unavailable";
    }
  }

  const healthy = database === "connected";
  return Response.json({
    status: healthy ? "ok" : "degraded",
    service: "nexora-ai",
    timestamp: new Date().toISOString(),
    capabilities: {
      opportunityAnalysisApi: "available",
      publicGitHubResearch: "available",
      aiModel: aiConfigured ? "configured" : "not_configured",
      database,
      auditLogging: database === "connected" ? "available" : "unavailable",
      broaderLiveResearchProvider: researchConfigured ? "configured" : "not_configured",
      customerDiscovery: "not_configured",
      durableJobRunner: "not_configured"
    },
    note: "Database status is checked with a read-only SELECT 1. AI and research provider configuration is not independently verified."
  }, { status: healthy ? 200 : 503 });
}
