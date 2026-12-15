import assert from "node:assert/strict";
import test from "node:test";
import type { MessageStreamEvent } from "eve/client";
import { getOpenChatTurnId, isChatTurnSettledEvent } from "@/lib/chat/events";
import { PAI_MESSAGES } from "@/lib/i18n";
import {
  buildGuestViewer,
  createGuestSessionToken,
  deriveEphemeralGuestId,
  getGuestIdFromHeaders,
  GUEST_SESSION_COOKIE_NAME,
  isAllowedOpenOrigin,
  isOpenAccessEnabled,
  verifyGuestSessionToken,
} from "@/lib/guest-auth";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";

test("mints and verifies signed guest session tokens and rejects tampered or expired tokens", () => {
  const now = Date.now();
  const { guestId, token } = createGuestSessionToken("pioneer-abc12345", now);

  assert.equal(guestId, "pioneer-abc12345");
  assert.equal(verifyGuestSessionToken(token, now + 10_000), "pioneer-abc12345");

  // Reject tampered payload or signature
  const tamperedPayload = token.replace("pioneer-abc12345", "pioneer-evil9999");
  assert.equal(verifyGuestSessionToken(tamperedPayload, now + 10_000), null);
  assert.equal(verifyGuestSessionToken(`${token}x`, now + 10_000), null);

  // Reject expired token (31 days later)
  const afterExpiry = now + 31 * 24 * 60 * 60 * 1000;
  assert.equal(verifyGuestSessionToken(token, afterExpiry), null);

  // Extract verified guestId from Cookie header
  const headers = new Headers({
    cookie: `other=1; ${GUEST_SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
  });
  assert.equal(getGuestIdFromHeaders(headers), "pioneer-abc12345");
  assert.equal(buildGuestViewer("pioneer-abc12345").id, "guest:pioneer-abc12345");
});

test("isolates ephemeral guest principals per IP and User-Agent when cookies are absent", () => {
  const h1 = new Headers({ "x-forwarded-for": "203.0.113.10", "user-agent": "PiBrowser/1.0" });
  const h2 = new Headers({ "x-forwarded-for": "203.0.113.11", "user-agent": "PiBrowser/1.0" });

  const id1 = deriveEphemeralGuestId(h1);
  const id2 = deriveEphemeralGuestId(h2);

  assert.match(id1, /^ephem-[a-f0-9]{16}$/);
  assert.notEqual(id1, id2);
});

test("enforces trusted origins for POST requests and permits same-origin GET streams", () => {
  const paiOriginPost = new Request("https://pai.axiomid.app/eve/v1/session", {
    headers: { host: "pai.axiomid.app", origin: "https://pai.axiomid.app" },
    method: "POST",
  });
  assert.equal(isAllowedOpenOrigin(paiOriginPost), true);

  const trustedPost = new Request("https://eve.axiomid.app/eve/v1/session", {
    headers: { host: "eve.axiomid.app", origin: "https://eve.axiomid.app" },
    method: "POST",
  });
  assert.equal(isAllowedOpenOrigin(trustedPost), true);

  const auraEmbedPost = new Request("https://eve.axiomid.app/eve/v1/session", {
    headers: { host: "eve.axiomid.app", origin: "https://www.axiomid.app" },
    method: "POST",
  });
  assert.equal(isAllowedOpenOrigin(auraEmbedPost), true);

  const piNetPost = new Request("https://eve.axiomid.app/eve/v1/session", {
    headers: { host: "eve.axiomid.app", origin: "https://axiomid8992.pinet.com" },
    method: "POST",
  });
  assert.equal(isAllowedOpenOrigin(piNetPost), true);

  const foreignPost = new Request("https://eve.axiomid.app/eve/v1/session", {
    headers: { host: "eve.axiomid.app", origin: "https://evil.example.com" },
    method: "POST",
  });
  assert.equal(isAllowedOpenOrigin(foreignPost), false);

  const nakedPost = new Request("https://eve.axiomid.app/eve/v1/session", {
    headers: { host: "eve.axiomid.app" },
    method: "POST",
  });
  assert.equal(isAllowedOpenOrigin(nakedPost), false);

  const sameOriginGetStream = new Request("https://eve.axiomid.app/eve/v1/session/s1/stream", {
    headers: { host: "eve.axiomid.app", "sec-fetch-site": "same-origin" },
    method: "GET",
  });
  assert.equal(isAllowedOpenOrigin(sameOriginGetStream), true);

  const crossSiteGetStream = new Request("https://eve.axiomid.app/eve/v1/session/s1/stream", {
    headers: {
      host: "eve.axiomid.app",
      referer: "https://evil.example.com/",
      "sec-fetch-site": "cross-site",
    },
    method: "GET",
  });
  assert.equal(isAllowedOpenOrigin(crossSiteGetStream), false);
});

test("enforces bounded in-memory rate limits when Redis is unconfigured", async () => {
  const key = `test-guest-${Date.now()}`;
  await enforceRateLimit({ key, limit: 2, prefix: "test:open", windowSeconds: 60 });
  await enforceRateLimit({ key, limit: 2, prefix: "test:open", windowSeconds: 60 });
  await assert.rejects(
    () => enforceRateLimit({ key, limit: 2, prefix: "test:open", windowSeconds: 60 }),
    (error: unknown) => error instanceof RateLimitError && error.retryAfter >= 1,
  );
});

test("allows explicit operator opt-out via EVE_OPEN_ACCESS=false", () => {
  const prev = process.env.EVE_OPEN_ACCESS;
  try {
    delete process.env.EVE_OPEN_ACCESS;
    assert.equal(isOpenAccessEnabled(), true);
    process.env.EVE_OPEN_ACCESS = "false";
    assert.equal(isOpenAccessEnabled(), false);
  } finally {
    if (prev === undefined) {
      delete process.env.EVE_OPEN_ACCESS;
    } else {
      process.env.EVE_OPEN_ACCESS = prev;
    }
  }
});

test("settles open turns on turn.completed, turn.failed, turn.cancelled and session boundaries", () => {
  const meta = { at: "2026-12-15T21:00:00.000Z", id: "evt_1" };
  const started: MessageStreamEvent = {
    type: "turn.started",
    data: { sequence: 1, turnId: "t1" },
    meta,
  };
  assert.equal(getOpenChatTurnId([started]), "t1");

  const settlingEvents: readonly MessageStreamEvent[] = [
    { type: "turn.completed", data: { sequence: 2, turnId: "t1" }, meta },
    { type: "turn.failed", data: { code: "ERR", message: "boom", sequence: 2, turnId: "t1" }, meta },
    { type: "turn.cancelled", data: { sequence: 2, turnId: "t1" }, meta },
    { type: "session.waiting", data: { continuationToken: "tok", wait: "next-user-message" }, meta },
    { type: "session.completed", meta },
    { type: "session.failed", data: { code: "ERR", message: "boom", sessionId: "s1" }, meta },
  ];

  for (const settled of settlingEvents) {
    assert.equal(isChatTurnSettledEvent(settled), true);
    assert.equal(getOpenChatTurnId([started, settled]), undefined);
  }
});

test("provides complete Arabic and English PAI Agent copy with zero Eve branding", () => {
  const enKeys = Object.keys(PAI_MESSAGES.en).sort();
  const arKeys = Object.keys(PAI_MESSAGES.ar).sort();
  assert.deepEqual(arKeys, enKeys);
  assert.equal(PAI_MESSAGES.en.brandName, "PAI Agent");
  assert.equal(PAI_MESSAGES.ar.brandName, "وكيل PAI");
  assert.equal(PAI_MESSAGES.ar.send, "إرسال");
  assert.ok(PAI_MESSAGES.ar.starterPrompts.length >= 4);

  const combined = JSON.stringify(PAI_MESSAGES);
  assert.equal(/\beve\b/i.test(combined), false);
});
