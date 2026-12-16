import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";

describe("server/rate-limit.ts (Login Rate Limiter)", () => {
  it("allows requests within limit and blocks once limit is reached", () => {
    const key = `test-key-${Date.now()}-${Math.random()}`;
    const r1 = checkRateLimit(key, 2, 60_000);
    const r2 = checkRateLimit(key, 2, 60_000);
    const r3 = checkRateLimit(key, 2, 60_000);

    assert.equal(r1.allowed, true);
    assert.equal(r1.retryAfterSeconds, 0);
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, false);
    assert.ok(r3.retryAfterSeconds >= 1);
  });

  it("resets window after windowMs elapses", async () => {
    const key = `test-expire-${Date.now()}-${Math.random()}`;
    assert.equal(checkRateLimit(key, 1, 30).allowed, true);
    assert.equal(checkRateLimit(key, 1, 30).allowed, false);
    await new Promise((r) => setTimeout(r, 45));
    assert.equal(checkRateLimit(key, 1, 30).allowed, true);
  });

  it("getClientIp extracts first x-forwarded-for, falls back to x-real-ip, then unknown", () => {
    const reqXff = new Request("http://localhost/api/auth/login", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    assert.equal(getClientIp(reqXff), "203.0.113.10");

    const reqReal = new Request("http://localhost/api/auth/login", {
      headers: { "x-real-ip": "198.51.100.5" },
    });
    assert.equal(getClientIp(reqReal), "198.51.100.5");

    const reqNone = new Request("http://localhost/api/auth/login");
    assert.equal(getClientIp(reqNone), "unknown");
  });
});
