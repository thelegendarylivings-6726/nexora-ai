export const runtime = "nodejs";

export async function GET() {
  const aiConfigured = Boolean(process.env.AI_PROVIDER && process.env.AI_API_KEY);
  const databaseConfigured = Boolean(process.env.DATABASE_URL);
  const researchConfigured = Boolean(process.env.RESEARCH_API_URL && process.env.RESEARCH_API_KEY);

  return Response.json({
    status: "ok",
    service: "nexora-ai",
    timestamp: new Date().toISOString(),
    capabilities: {
      opportunityAnalysisApi: "available",
      publicGitHubResearch: "available",
      aiModel: aiConfigured ? "configured" : "not_configured",
      database: databaseConfigured ? "configured" : "not_configured",
      broaderLiveResearchProvider: researchConfigured ? "configured" : "not_configured",
      customerDiscovery: "not_configured",
      durableJobRunner: "not_configured"
    },
    note: "Health checks configuration presence only; it does not verify external credentials or make paid model/search calls."
  });
}