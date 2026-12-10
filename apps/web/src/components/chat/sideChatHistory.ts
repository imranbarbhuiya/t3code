import type { OrchestrationV2ThreadShell, ThreadId } from "@t3tools/contracts";
import * as DateTime from "effect/DateTime";

/**
 * The side chats started from `parentThreadId`, newest first. Side chats that never got a message
 * are left out: closing one deletes it, so it is not history.
 */
export function selectSideChatHistory(
  parentThreadId: ThreadId,
  threads: ReadonlyArray<OrchestrationV2ThreadShell>,
): ReadonlyArray<OrchestrationV2ThreadShell> {
  return threads
    .filter(
      (thread) =>
        thread.lineage.sideChat === true &&
        thread.lineage.parentThreadId === parentThreadId &&
        thread.deletedAt === null &&
        thread.latestUserMessageAt !== null,
    )
    .toSorted(
      (left, right) =>
        DateTime.toEpochMillis(right.updatedAt) - DateTime.toEpochMillis(left.updatedAt),
    );
}
