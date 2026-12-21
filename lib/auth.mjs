import { timingSafeEqual } from "node:crypto";

export function isOwnerRequest(request) {
  const expected = process.env.NEXORA_OWNER_KEY;
  if (!expected || expected.length < 32) return false;
  const header = request.headers.get("authorization") || "";
  const supplied = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!supplied || supplied.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
}
