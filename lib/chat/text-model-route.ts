import {
  DEFAULT_TEXT_MODEL_ROUTE,
  isPaiTextModelRouteId,
  PAI_TEXT_MODEL_ROUTE_STORAGE_KEY,
  type PaiTextModelRouteId,
} from "@/lib/pai-models";

/**
 * Client-side store for the selected live text-model route.
 *
 * The selection must survive the home → chat route transition (the home
 * composer hands its draft to the session page through provisional-chat
 * storage), so it persists to localStorage instead of React state and is read
 * at send time by `AgentChatSession.sendMessage`.
 */

let currentRoute: PaiTextModelRouteId = DEFAULT_TEXT_MODEL_ROUTE;
let loadedFromStorage = false;
const listeners = new Set<() => void>();

function readStoredRoute(): PaiTextModelRouteId {
  if (typeof window === "undefined") {
    return DEFAULT_TEXT_MODEL_ROUTE;
  }

  try {
    const stored = window.localStorage.getItem(PAI_TEXT_MODEL_ROUTE_STORAGE_KEY);
    return isPaiTextModelRouteId(stored) ? stored : DEFAULT_TEXT_MODEL_ROUTE;
  } catch {
    return DEFAULT_TEXT_MODEL_ROUTE;
  }
}

function persistRoute(route: PaiTextModelRouteId) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(PAI_TEXT_MODEL_ROUTE_STORAGE_KEY, route);
  } catch {
    // Storage may be unavailable (private mode, quota); the in-memory value
    // still applies for this page load.
  }
}

function ensureLoaded() {
  if (!loadedFromStorage) {
    loadedFromStorage = true;
    currentRoute = readStoredRoute();
  }
}

export function getPaiTextModelRoute(): PaiTextModelRouteId {
  ensureLoaded();
  return currentRoute;
}

export function setPaiTextModelRoute(route: PaiTextModelRouteId) {
  const next = isPaiTextModelRouteId(route) ? route : DEFAULT_TEXT_MODEL_ROUTE;
  ensureLoaded();

  if (next === currentRoute) {
    return;
  }

  currentRoute = next;
  persistRoute(next);

  for (const listener of listeners) {
    listener();
  }
}

export function subscribePaiTextModelRoute(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}
