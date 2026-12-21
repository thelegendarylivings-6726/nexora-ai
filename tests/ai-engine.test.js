import test from "node:test";
import assert from "node:assert/strict";
import { runGeminiEngine } from "../lib/ai-engine.mjs";

test("Gemini engine requires an API key", async () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  await assert.rejects(() => runGeminiEngine("Research a public software opportunity"), /GEMINI_API_KEY/);
  if (previous === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = previous;
});

test("Gemini engine enables public search grounding and returns citations", async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  const previousFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = "test-key";
  let requestBody;
  globalThis.fetch = async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return new Response(JSON.stringify({
      candidates: [{
        content: { parts: [{ text: JSON.stringify({ executiveSummary: "A tested result", opportunityScore: 70 }) }] },
        groundingMetadata: {
          webSearchQueries: ["workflow automation market"],
          groundingChunks: [{ web: { title: "Public source", uri: "https://example.com/report" } }]
        }
      }]
    }), { status: 200, headers: { "content-type": "application/json" } });
  };
  try {
    const output = await runGeminiEngine("Research workflow automation");
    assert.equal(requestBody.tools[0].google_search !== undefined, true);
    assert.equal(output.result.opportunityScore, 70);
    assert.equal(output.sources[0].url, "https://example.com/report");
    assert.deepEqual(output.queries, ["workflow automation market"]);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
  }
});
