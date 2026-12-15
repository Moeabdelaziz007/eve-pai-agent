import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { OPEN_GUEST_VIEWER, type Viewer } from "@/lib/chat/types";

export const GUEST_SESSION_COOKIE_NAME = "eve_guest_session";
export const GUEST_SESSION_MAX_AGE = 60 * 60 * 24 * 30;

const GUEST_TOKEN_VERSION = "v1";
const GUEST_ID_PATTERN = /^[a-z0-9-]{8,64}$/i;
const TRUSTED_EXACT_HOSTS = new Set([
  "pai.axiomid.app",
  "eve.axiomid.app",
  "axiomid.app",
  "www.axiomid.app",
  "eve-pai-agent.vercel.app",
  "localhost",
  "127.0.0.1",
]);

export { OPEN_GUEST_VIEWER };

export function isOpenAccessEnabled(): boolean {
  return process.env.EVE_OPEN_ACCESS?.trim().toLowerCase() !== "false";
}

function getGuestSigningSecret(): string {
  return (
    process.env.EVE_PRIVATE_KEY?.trim() ||
    process.env.BETTER_AUTH_SECRET?.trim() ||
    process.env.EVE_CHAT_PASSWORD?.trim() ||
    "eve-pai-agent-open-guest-fallback-v1"
  );
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function signGuestPayload(payload: string): string {
  return createHmac("sha256", getGuestSigningSecret())
    .update(`eve-pai-guest:${payload}`)
    .digest("base64url");
}

export function createGuestSessionToken(
  guestId: string = randomUUID(),
  now = Date.now(),
): { readonly guestId: string; readonly token: string } {
  const expiresAt = Math.floor(now / 1000) + GUEST_SESSION_MAX_AGE;
  const payload = `${GUEST_TOKEN_VERSION}.${guestId}.${expiresAt}`;
  const signature = signGuestPayload(payload);

  return {
    guestId,
    token: `${payload}.${signature}`,
  };
}

export function verifyGuestSessionToken(
  token: string | undefined,
  now = Date.now(),
): string | null {
  if (!token) {
    return null;
  }

  const [version, guestId, expiresAtRaw, signature, ...extra] = token.split(".");
  const expiresAt = Number(expiresAtRaw);

  if (
    version !== GUEST_TOKEN_VERSION ||
    !guestId ||
    !GUEST_ID_PATTERN.test(guestId) ||
    !signature ||
    extra.length > 0 ||
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= Math.floor(now / 1000)
  ) {
    return null;
  }

  const expected = signGuestPayload(`${version}.${guestId}.${expiresAt}`);
  if (!timingSafeEqual(sha256(signature), sha256(expected))) {
    return null;
  }

  return guestId;
}

export function getGuestIdFromHeaders(headers: Headers): string | null {
  const cookieHeader = headers.get("cookie");
  if (!cookieHeader) {
    return null;
  }

  const entry = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${GUEST_SESSION_COOKIE_NAME}=`));

  if (!entry) {
    return null;
  }

  const rawValue = entry.slice(GUEST_SESSION_COOKIE_NAME.length + 1);
  try {
    return verifyGuestSessionToken(decodeURIComponent(rawValue));
  } catch {
    return null;
  }
}

export function buildGuestViewer(guestId?: string | null): Viewer {
  return {
    ...OPEN_GUEST_VIEWER,
    id: guestId ? `guest:${guestId}` : OPEN_GUEST_VIEWER.id,
  };
}

export function getClientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  return headers.get("x-real-ip")?.trim() || "unknown";
}

export function deriveEphemeralGuestId(headers: Headers): string {
  const ip = getClientIpFromHeaders(headers);
  const ua = headers.get("user-agent")?.trim() || "unknown";
  const digest = createHash("sha256")
    .update(`eve-ephem:${ip}:${ua}`)
    .digest("hex")
    .slice(0, 16);

  return `ephem-${digest}`;
}

function isTrustedHostname(hostname: string, requestHost: string | null): boolean {
  const normalized = hostname.toLowerCase();
  const normalizedRequestHostname = requestHost?.split(":")[0]?.toLowerCase() ?? null;

  if (normalizedRequestHostname && normalized === normalizedRequestHostname) {
    return true;
  }

  if (TRUSTED_EXACT_HOSTS.has(normalized)) {
    return true;
  }

  return (
    normalized.endsWith(".axiomid.app") ||
    normalized.endsWith(".pinet.com") ||
    normalized.endsWith(".minepi.com") ||
    normalized.endsWith("-axiom-id.vercel.app")
  );
}

function isTrustedOriginUrl(rawUrl: string, requestHost: string | null): boolean {
  try {
    const parsed = new URL(rawUrl);
    const isLocal =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    if (parsed.protocol !== "https:" && !(isLocal && parsed.protocol === "http:")) {
      return false;
    }
    return isTrustedHostname(parsed.hostname, requestHost);
  } catch {
    return false;
  }
}

export function isAllowedOpenOrigin(request: Request): boolean {
  const requestHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const origin = request.headers.get("origin");

  if (origin) {
    return isTrustedOriginUrl(origin, requestHost);
  }

  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  const referer = request.headers.get("referer");
  const method = request.method.toUpperCase();

  if (method === "GET" || method === "HEAD") {
    if (secFetchSite === "cross-site") {
      return referer ? isTrustedOriginUrl(referer, requestHost) : false;
    }
    if (referer) {
      return isTrustedOriginUrl(referer, requestHost);
    }
    return true;
  }

  if (secFetchSite === "same-origin" || secFetchSite === "same-site") {
    return true;
  }

  if (referer) {
    return isTrustedOriginUrl(referer, requestHost);
  }

  return false;
}
