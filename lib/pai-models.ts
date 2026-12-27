/**
 * Shared text-model routing contract for PAI Agent.
 *
 * Imported by both the browser chat shell and the eve agent runtime, so this
 * module must stay free of React/Next.js dependencies.
 */

/**
 * DeepSeek V4.1 Flash (1214) is the free-tier-accessible DeepSeek V4.1 Flash
 * release on Vercel AI Gateway. The `-ultrafast` serving variant requires paid
 * gateway credits, so PAI uses this zero-key OIDC-accessible route instead.
 */
export const PAI_DEFAULT_TEXT_MODEL_ID = "deepseek/deepseek-v4.1-flash-1214" as const;

/**
 * Live text routes selectable in the ModelRoutePicker.
 *
 * Every route currently resolves to the same free-tier DeepSeek model. Keeping
 * `auto` as the default preserves room for future routing policy without
 * changing the client/server contract.
 */
export const PAI_TEXT_MODEL_ROUTES = {
  auto: PAI_DEFAULT_TEXT_MODEL_ID,
  "deepseek-v4.1-flash": PAI_DEFAULT_TEXT_MODEL_ID,
} as const;

export type PaiTextModelRouteId = keyof typeof PAI_TEXT_MODEL_ROUTES;

export const DEFAULT_TEXT_MODEL_ROUTE: PaiTextModelRouteId = "auto";
export const PAI_TEXT_MODEL_ROUTE_STORAGE_KEY = "pai-agent:text-model-route";

/**
 * Key used inside the ephemeral eve `clientContext` payload sent with each
 * chat turn. eve serializes an object clientContext into a one-turn user-role
 * message prefixed with `Client context: `.
 */
export const PAI_CLIENT_CONTEXT_MODEL_ROUTE_KEY = "paiTextModelRoute";
const CLIENT_CONTEXT_PREFIX = "Client context: ";

export type PaiModelRouteId = PaiTextModelRouteId | "image-gen" | "video-gen";

export function isPaiTextModelRouteId(value: unknown): value is PaiTextModelRouteId {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(PAI_TEXT_MODEL_ROUTES, value)
  );
}

/**
 * Resolve a client-supplied route to an allowlisted gateway model id.
 * Unknown or missing routes fall back to the default zero-key model.
 */
export function resolvePaiTextModelId(route: unknown): string {
  return isPaiTextModelRouteId(route)
    ? PAI_TEXT_MODEL_ROUTES[route]
    : PAI_TEXT_MODEL_ROUTES.auto;
}

export function buildPaiTextModelClientContext(
  route: PaiTextModelRouteId,
): Record<string, string> {
  return {
    [PAI_CLIENT_CONTEXT_MODEL_ROUTE_KEY]: isPaiTextModelRouteId(route)
      ? route
      : DEFAULT_TEXT_MODEL_ROUTE,
  };
}

type ContextMessage = {
  readonly content?: unknown;
  readonly role?: string;
};

function extractText(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (!Array.isArray(content)) {
    return "";
  }

  return content
    .map((part) => {
      if (typeof part === "string") {
        return part;
      }

      if (part && typeof part === "object" && "text" in part) {
        const text = (part as { readonly text?: unknown }).text;
        return typeof text === "string" ? text : "";
      }

      return "";
    })
    .join("");
}

/**
 * Find the most recent valid text-model route in a conversation's messages.
 *
 * Only the allowlisted route id is returned; arbitrary model ids from client
 * context are ignored. Returns `undefined` when no valid route was provided.
 */
export function findLatestPaiTextModelRoute(
  messages: readonly ContextMessage[],
): PaiTextModelRouteId | undefined {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];

    if (!message || message.role !== "user") {
      continue;
    }

    const text = extractText(message.content).trim();

    if (!text.startsWith(CLIENT_CONTEXT_PREFIX)) {
      continue;
    }

    try {
      const parsed: unknown = JSON.parse(text.slice(CLIENT_CONTEXT_PREFIX.length).trim());

      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        continue;
      }

      const candidate = (parsed as Record<string, unknown>)[PAI_CLIENT_CONTEXT_MODEL_ROUTE_KEY];

      if (isPaiTextModelRouteId(candidate)) {
        return candidate;
      }
    } catch {
      // Malformed client context is ignored; the fallback model stays active.
    }
  }

  return undefined;
}
