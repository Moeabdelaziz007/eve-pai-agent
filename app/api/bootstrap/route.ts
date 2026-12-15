import { NextResponse } from "next/server";
import { listChatsPageByUser } from "@/lib/db/queries";
import {
  buildGuestViewer,
  createGuestSessionToken,
  getGuestIdFromHeaders,
  GUEST_SESSION_COOKIE_NAME,
  GUEST_SESSION_MAX_AGE,
} from "@/lib/guest-auth";
import { getServerViewer } from "@/lib/session";
import { getSetupStatus } from "@/lib/setup";

export async function GET(request: Request) {
  const setupStatus = await getSetupStatus();
  let viewer = await getServerViewer(setupStatus);
  let newGuestCookieToken: string | null = null;

  if (setupStatus.appReady && setupStatus.authMode === "open") {
    const existingGuestId = getGuestIdFromHeaders(request.headers);
    if (existingGuestId) {
      viewer = buildGuestViewer(existingGuestId);
    } else {
      const issued = createGuestSessionToken();
      viewer = buildGuestViewer(issued.guestId);
      newGuestCookieToken = issued.token;
    }
  }

  const initialChatsPage =
    viewer && setupStatus.appReady && setupStatus.storageMode === "database"
      ? await listChatsPageByUser(viewer.id)
      : { items: [], nextCursor: null };

  const response = NextResponse.json({
    chats: initialChatsPage.items,
    nextCursor: initialChatsPage.nextCursor,
    setupStatus,
    viewer,
  });

  if (newGuestCookieToken) {
    const forwardedProto = request.headers.get("x-forwarded-proto");
    const isHttps =
      forwardedProto === "https" ||
      request.url.startsWith("https://") ||
      process.env.VERCEL === "1";

    response.cookies.set(GUEST_SESSION_COOKIE_NAME, newGuestCookieToken, {
      httpOnly: true,
      maxAge: GUEST_SESSION_MAX_AGE,
      path: "/",
      sameSite: isHttps ? "none" : "lax",
      secure: isHttps,
    });
  }

  return response;
}
