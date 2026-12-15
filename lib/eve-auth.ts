import { ForbiddenError, type AuthFn } from "eve/channels/auth";
import { auth } from "@/lib/auth";
import {
  deriveEphemeralGuestId,
  getClientIpFromHeaders,
  getGuestIdFromHeaders,
  isAllowedOpenOrigin,
} from "@/lib/guest-auth";
import { getPasswordSessionFromHeaders } from "@/lib/password-auth";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { getSetupStatus } from "@/lib/setup";

const OPEN_GUEST_SEND_LIMIT = 30;
const OPEN_GUEST_WINDOW_SECONDS = 60 * 60;
const NON_BILLABLE_CONTROL_SUFFIXES = ["/cancel", "/clear", "/compact", "/reset"];

export const betterAuthEveAuth: AuthFn<Request> = async (request) => {
  const setupStatus = await getSetupStatus();

  if (!setupStatus.appReady || setupStatus.authMode !== "vercel") {
    return null;
  }

  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return null;
  }

  return {
    attributes: {
      email: session.user.email,
      name: session.user.name,
    },
    authenticator: "better-auth",
    issuer: "better-auth",
    principalId: session.user.id,
    principalType: "user",
    subject: session.user.email,
  };
};

export const passwordEveAuth: AuthFn<Request> = async (request) => {
  const setupStatus = await getSetupStatus();

  if (
    !setupStatus.appReady ||
    setupStatus.authMode !== "password" ||
    !getPasswordSessionFromHeaders(request.headers)
  ) {
    return null;
  }

  return {
    attributes: {
      email: "local@eve.dev",
      name: "eve user",
    },
    authenticator: "password",
    issuer: "eve-chat-template",
    principalId: "eve-chat-user",
    principalType: "user",
    subject: "eve-chat-user",
  };
};

export const openGuestEveAuth: AuthFn<Request> = async (request) => {
  const setupStatus = await getSetupStatus();

  if (!setupStatus.appReady || setupStatus.authMode !== "open") {
    return null;
  }

  if (!isAllowedOpenOrigin(request)) {
    throw new ForbiddenError({
      message: "Origin not permitted for Eve AI Assistant.",
    });
  }

  const guestId =
    getGuestIdFromHeaders(request.headers) ??
    deriveEphemeralGuestId(request.headers);
  const clientIp = getClientIpFromHeaders(request.headers);
  const pathname = new URL(request.url).pathname;
  const isBillablePost =
    request.method.toUpperCase() === "POST" &&
    !NON_BILLABLE_CONTROL_SUFFIXES.some((suffix) => pathname.endsWith(suffix));

  if (isBillablePost) {
    try {
      await enforceRateLimit({
        key: `${clientIp}:${guestId}`,
        limit: OPEN_GUEST_SEND_LIMIT,
        prefix: "eve:open:send",
        windowSeconds: OPEN_GUEST_WINDOW_SECONDS,
      });
    } catch (error) {
      if (error instanceof RateLimitError) {
        throw new ForbiddenError({
          message: `Too many requests. Please wait ${error.retryAfter}s and try again.`,
        });
      }
      throw error;
    }
  }

  const principalId = `guest:${guestId}`;
  return {
    attributes: {
      email: `${guestId}@guest.axiomid.app`,
      name: "Pioneer",
    },
    authenticator: "open-guest",
    issuer: "eve.axiomid.app",
    principalId,
    principalType: "user",
    subject: principalId,
  };
};
