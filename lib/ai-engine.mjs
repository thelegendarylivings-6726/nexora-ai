const DEFAULT_MODEL = "gemini-3.8-flash";
const API_ROOT = "https://generativelanguage.googleapis.com/v1beta/models/";

function parseJson(text) {
  const cleaned = text.trim().replace(/^\`\`\`(?:json)?\s*/i, "").replace(/\s*\`\`\`$/, "");
  return JSON.parse(cleaned);
}

export async function runGeminiEngine(brief) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured.");
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const prompt = [
    "You are NEXORA AI, an evidence-led autonomous software business research and product planning engine.",
    "Use Google Search grounding to research current public information. Use only public, lawful sources. Never copy proprietary code, confidential information, protected branding, or private personal data.",
    "Do not invent sources, customer quotes, prices, market sizes, revenue, or facts. Separate verified observations from hypotheses. Cite URLs from grounding metadata in the final result.",
    "The owner controls all pricing and must approve outreach, purchases, contracts, account changes, deployments, and other external side effects. Do not perform those actions.",
    "Analyze the user's objective and return valid JSON only with keys: executiveSummary, researchFindings (array of objects with claim, evidenceType, confidence, sourceUrls), customerProblems (array), targetCustomers (array), opportunityScore (integer 0-100), scoreRationale, originalProductConcept, mvpFeatures (array), technicalArchitecture (array), buildPlan (array), validationPlan (array), businessModelHypotheses (array), risks (array), nextBestActions (array), limitations (array).",
    "Make the result practical, specific, and globally oriented. If the evidence is weak, say so. Do not claim a product is built or deployed.",
    "User objective:",
    brief
  ].join("\n\n");

  const response = await fetch(`${API_ROOT}${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.2 }
    }),
    signal: AbortSignal.timeout(55000),
    cache: "no-store"
  });

  if (!response.ok) {
    const status = response.status;
    if (status === 400 || status === 401 || status === 403) throw new Error("Gemini rejected the request. Check the API key, model access and Google AI Studio quota.");
    if (status === 429) throw new Error("Gemini free-tier quota or rate limit reached. Wait and retry.");
    throw new Error(`Gemini provider unavailable (HTTP ${status}).`);
  }

  const payload = await response.json();
  const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
  if (!text) throw new Error("Gemini returned no text result.");
  const result = parseJson(text);
  const chunks = payload.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources = chunks.map((chunk) => chunk.web).filter((web) => web?.uri).map((web) => ({
    title: web.title || web.uri,
    url: web.uri
  }));
  const queries = payload.candidates?.[0]?.groundingMetadata?.webSearchQueries || [];
  return { model, result, sources, queries, generatedAt: new Date().toISOString() };
}
