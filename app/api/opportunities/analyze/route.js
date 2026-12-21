import { analyzeOpportunity, validateOpportunityInput } from "../../../../lib/opportunity-engine.mjs";
import { saveOpportunity } from "../../../../lib/db.mjs";

export const runtime = "nodejs";

export async function POST(request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 32_768) {
    return Response.json({ error: "Request body is too large (32 KB maximum)." }, { status: 413 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send a valid JSON request body." }, { status: 400 });
  }

  const validationError = validateOpportunityInput(body);
  if (validationError) return Response.json({ error: validationError }, { status: 400 });

  try {
    const result = analyzeOpportunity(body);
    let persistence = { status: "not_saved", id: null, auditLogged: false };
    try {
      const saved = await saveOpportunity(body, result);
      persistence = { status: "saved", id: saved.id, createdAt: saved.created_at, auditLogged: saved.auditLogged };
    } catch {
      persistence = { status: "unavailable", id: null, auditLogged: false };
    }

    const limitations = persistence.status === "saved"
      ? result.limitations.filter((item) => item !== "No evidence has been independently verified or persisted to a database.")
      : result.limitations;

    return Response.json({
      status: "analyzed",
      result: { ...result, limitations },
      persistence
    }, { status: 200 });
  } catch {
    return Response.json({ error: "Analysis could not be completed. Check the supplied evidence fields." }, { status: 400 });
  }
}

export async function GET() {
  return Response.json({
    service: "NEXORA AI Opportunity Analysis",
    method: "POST",
    status: "available",
    persistence: process.env.DATABASE_URL ? "configured" : "not_configured",
    aiModel: "not_configured",
    liveWebResearch: "not_configured",
    description: "Analyzes user-supplied product details and public evidence; persists successful analyses and audit events when the database is available."
  });
}
