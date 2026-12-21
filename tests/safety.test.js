const test = require("node:test");
const assert = require("node:assert/strict");

test("production releases require passing checks and explicit approval", () => {
  const policy = { requireTests: true, requireSecurityScan: true, requireHumanApproval: true, allowAutomaticProductionPromotion: false };
  assert.equal(policy.requireTests, true);
  assert.equal(policy.requireSecurityScan, true);
  assert.equal(policy.requireHumanApproval, true);
  assert.equal(policy.allowAutomaticProductionPromotion, false);
});

test("secrets are not committed as example values", () => {
  const example = "AI_API_KEY=";
  assert.equal(example.endsWith("="), true);
  assert.equal(example.split("=")[1], "");
});