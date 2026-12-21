const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const positiveSignals = ["manual", "spreadsheet", "repetitive", "slow", "expensive", "error", "fragmented", "duplicate", "compliance", "integration", "24/7", "24 hours", "time-consuming", "costly"];
const severitySignals = ["critical", "daily", "frequent", "high volume", "revenue", "compliance", "customer loss", "delayed"];

export function analyzeOpportunity(input) {
  const painPoints = input.painPoints.map((item) => item.trim()).filter(Boolean);
  const evidence = input.evidence.map((item) => ({
    sourceTitle: item.sourceTitle.trim(),
    sourceUrl: item.sourceUrl,
    observation: item.observation.trim()
  }));

  const painText = painPoints.join(" ").toLowerCase();
  const evidenceText = evidence.map((item) => item.observation).join(" ").toLowerCase();
  const positiveMatches = positiveSignals.filter((word) => painText.includes(word)).length;
  const severityMatches = severitySignals.filter((word) => painText.includes(word) || evidenceText.includes(word)).length;
  const evidenceQuality = clamp(evidence.length * 12 + new Set(evidence.map((item) => new URL(item.sourceUrl).hostname)).size * 5, 0, 30);
  const painSpecificity = clamp(painPoints.length * 5 + Math.min(positiveMatches, 5) * 3 + Math.min(severityMatches, 4) * 2, 0, 35);
  const customerClarity = input.targetCustomer.trim().length >= 20 ? 15 : input.targetCustomer.trim().length >= 8 ? 10 : 5;
  const productClarity = input.productName.trim().length >= 3 && input.category.trim().length >= 3 ? 10 : 5;
  const score = clamp(evidenceQuality + painSpecificity + customerClarity + productClarity, 0, 100);

  const gaps = [];
  if (evidence.length < 3) gaps.push("Collect at least 3 independent public sources before treating this opportunity as validated.");
  if (new Set(evidence.map((item) => new URL(item.sourceUrl).hostname)).size < 2) gaps.push("Add evidence from a second independent domain.");
  if (painPoints.length < 3) gaps.push("Document at least 3 specific customer pain points.");
  if (input.targetCustomer.trim().length < 20) gaps.push("Define the buyer, team size and industry more precisely.");
  if (!input.websiteUrl) gaps.push("Add the official product website for a fuller competitor review.");

  const strengths = [];
  if (evidence.length >= 3) strengths.push("Several public evidence items were supplied.");
  if (painPoints.length >= 3) strengths.push("Multiple customer pain points are documented.");
  if (positiveMatches > 0) strengths.push("Pain descriptions include operational friction or cost signals.");
  if (customerClarity >= 15) strengths.push("The target customer description is reasonably specific.");
  if (!strengths.length) strengths.push("A starting product and problem statement has been captured.");

  return {
    product: { name: input.productName.trim(), category: input.category.trim(), websiteUrl: input.websiteUrl || null },
    targetCustomer: input.targetCustomer.trim(),
    opportunityScore: score,
    scoreMeaning: score >= 75 ? "Promising — validate with customer interviews and stronger independent evidence." : score >= 45 ? "Early signal — more research is needed before committing to a build." : "Unvalidated — gather clearer pain points and independent evidence first.",
    strengths,
    validationGaps: gaps,
    productHypothesis: {
      concept: "Build an original workflow product that addresses the documented customer pains; do not reproduce the competitor's protected implementation.",
      mustHaveFeatures: painPoints.slice(0, 5).map((pain) => `A workflow that reduces: ${pain}`),
      validationPlan: ["Interview 5 target buyers.", "Verify the problem frequency and current workaround.", "Test a clickable prototype with 3 target users.", "Estimate delivery and support costs before setting a price."]
    },
    businessModelHypothesis: {
      buyer: input.targetCustomer.trim(),
      valueMetric: "Time saved, error reduction, throughput or avoided operating cost — validate which metric buyers value.",
      revenueOptions: ["Per-seat subscription", "Usage-based subscription", "Fixed monthly workflow automation service"],
      note: "These are hypotheses, not verified willingness-to-pay or a recommended selling price. The owner sets the final price."
    },
    evidence,
    generatedAt: new Date().toISOString(),
    limitations: ["This is a deterministic first-pass analysis, not an AI model or live web search.", "Only user-supplied public evidence is analyzed.", "No evidence has been independently verified or persisted to a database."]
  };
}

export function validateOpportunityInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "Request body must be a JSON object.";
  const required = ["productName", "category", "targetCustomer"];
  for (const key of required) {
    if (typeof body[key] !== "string" || body[key].trim().length < 2 || body[key].length > 300) return `${key} must be a string between 2 and 300 characters.`;
  }
  if (body.productName.length > 120 || body.category.length > 100) return "Product name or category is too long.";
  if (!Array.isArray(body.painPoints) || body.painPoints.length < 1 || body.painPoints.length > 8 || body.painPoints.some((v) => typeof v !== "string" || v.trim().length < 5 || v.length > 500)) return "painPoints must contain 1–8 specific text items (5–500 characters each).";
  if (!Array.isArray(body.evidence) || body.evidence.length < 1 || body.evidence.length > 10) return "evidence must contain 1–10 public source items.";
  for (const item of body.evidence) {
    if (!item || typeof item.sourceTitle !== "string" || item.sourceTitle.trim().length < 2 || item.sourceTitle.length > 200) return "Each evidence item needs a sourceTitle (2–200 characters).";
    if (typeof item.observation !== "string" || item.observation.trim().length < 10 || item.observation.length > 1000) return "Each evidence item needs an observation (10–1000 characters).";
    try {
      const url = new URL(item.sourceUrl);
      if (url.protocol !== "https:" || !url.hostname.includes(".")) return "Evidence URLs must be valid HTTPS public URLs.";
    } catch { return "Each evidence item needs a valid HTTPS sourceUrl."; }
  }
  if (body.websiteUrl) {
    try { if (new URL(body.websiteUrl).protocol !== "https:") return "websiteUrl must use HTTPS."; }
    catch { return "websiteUrl must be a valid HTTPS URL."; }
  }
  return null;
}
