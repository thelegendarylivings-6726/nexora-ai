export const runtime = "nodejs";

export async function GET() {
  return Response.json({
    status: "ok",
    service: "nexora-ai",
    timestamp: new Date().toISOString(),
    aiProviderConfigured: Boolean(process.env.AI_PROVIDER && process.env.AI_API_KEY),
    note: "Health endpoint does not make external model calls."
  });
}