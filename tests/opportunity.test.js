const test = require("node:test");
const assert = require("node:assert/strict");

test("rejects missing evidence", async () => {
  const { validateOpportunityInput } = await import("../lib/opportunity-engine.mjs");
  const error = validateOpportunityInput({ productName: "CRM", category: "SaaS", targetCustomer: "Small sales teams", painPoints: ["Manual lead updates"], evidence: [] });
  assert.match(error, /evidence/);
});

test("rejects non-HTTPS evidence URLs", async () => {
  const { validateOpportunityInput } = await import("../lib/opportunity-engine.mjs");
  const error = validateOpportunityInput({
    productName: "CRM tool", category: "SaaS", targetCustomer: "Small B2B sales teams",
    painPoints: ["Manual data entry takes too long"],
    evidence: [{ sourceTitle: "Public review", sourceUrl: "http://example.com/review", observation: "Users report repetitive manual work every day." }]
  });
  assert.match(error, /HTTPS/);
});

test("returns a bounded score and explicit evidence limitations", async () => {
  const { analyzeOpportunity, validateOpportunityInput } = await import("../lib/opportunity-engine.mjs");
  const input = {
    productName: "Workflow CRM", category: "Business SaaS", targetCustomer: "Small B2B sales teams with 5–30 employees",
    painPoints: ["Manual spreadsheet updates are repetitive and slow", "Frequent duplicate records cause errors", "Daily lead follow-up is time-consuming"],
    evidence: [
      { sourceTitle: "Review one", sourceUrl: "https://example.com/review", observation: "Teams report repetitive manual data entry and frequent errors." },
      { sourceTitle: "Review two", sourceUrl: "https://reviews.example.org/item", observation: "Users say daily lead follow-up is slow and time-consuming." },
      { sourceTitle: "Docs", sourceUrl: "https://docs.example.net/product", observation: "The workflow requires several manual steps to update records." }
    ]
  };
  assert.equal(validateOpportunityInput(input), null);
  const result = analyzeOpportunity(input);
  assert.ok(result.opportunityScore >= 0 && result.opportunityScore <= 100);
  assert.equal(result.evidence.length, 3);
  assert.ok(result.limitations.some((item) => item.includes("not an AI model")));
});
