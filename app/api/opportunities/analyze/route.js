import { analyzeOpportunity, validateOpportunityInput } from "../../../../lib/opportunity-engine.mjs";

export const runtime = "nodejs";

export async function POST(request) {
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
    return Response.json({ status: "analyzed", result }, { status: 200 });
  } catch {
    return Response.json({ error: "Analysis could not be completed. Check the supplied evidence fields." }, { status: 400 });
  }
}

export async function GET() {
  return Response.json({
    service: "NEXORA AI Opportunity Analysis",
    method: "POST",
    status: "available",
    persistence: "not_configured",
    aiModel: "not_configured",
    liveWebResearch: "not_configured",
    description: "Accepts user-supplied product details, customer pains and public evidence; returns a deterministic first-pass opportunity assessment."
  });
}
