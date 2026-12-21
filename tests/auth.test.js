import test from "node:test";
import assert from "node:assert/strict";
import { isOwnerRequest } from "../lib/auth.mjs";

test("owner auth rejects missing configuration", () => {
  const previous = process.env.NEXORA_OWNER_KEY;
  delete process.env.NEXORA_OWNER_KEY;
  assert.equal(isOwnerRequest(new Request("https://nexora.test/api/engine/run")), false);
  if (previous === undefined) delete process.env.NEXORA_OWNER_KEY;
  else process.env.NEXORA_OWNER_KEY = previous;
});

test("owner auth accepts only the configured bearer key", () => {
  const previous = process.env.NEXORA_OWNER_KEY;
  process.env.NEXORA_OWNER_KEY = "a".repeat(64);
  const valid = new Request("https://nexora.test/api/engine/run", {
    headers: { authorization: `Bearer ${"a".repeat(64)}` }
  });
  const invalid = new Request("https://nexora.test/api/engine/run", {
    headers: { authorization: `Bearer ${"b".repeat(64)}` }
  });
  assert.equal(isOwnerRequest(valid), true);
  assert.equal(isOwnerRequest(invalid), false);
  if (previous === undefined) delete process.env.NEXORA_OWNER_KEY;
  else process.env.NEXORA_OWNER_KEY = previous;
});
