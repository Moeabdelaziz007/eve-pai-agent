import type { MessageStreamEvent } from "eve/client";

export function isChatTurnSettledEvent(event: MessageStreamEvent): boolean {
  return (
    event.type === "session.completed" ||
    event.type === "session.failed" ||
    event.type === "session.waiting" ||
    event.type === "turn.completed" ||
    event.type === "turn.failed" ||
    event.type === "turn.cancelled"
  );
}

export function getOpenChatTurnId(events: readonly MessageStreamEvent[]): string | undefined {
  let turnId: string | undefined;

  for (const event of events) {
    if (event.type === "turn.started") {
      turnId = event.data.turnId;
    } else if (isChatTurnSettledEvent(event)) {
      turnId = undefined;
    }
  }

  return turnId;
}
