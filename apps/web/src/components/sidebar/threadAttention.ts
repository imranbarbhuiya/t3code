import { hasUnseenRunFailure } from "@t3tools/client-runtime/state/thread-settled";
import { resolveThreadListRowStatus } from "@t3tools/client-runtime/state/thread-status";

import { resolveThreadLastVisitedAt, resolveThreadStatusPill } from "../Sidebar.logic";

type ThreadStatusInput = Parameters<typeof resolveThreadStatusPill>[0]["thread"];

/**
 * Whether a thread shows a status in the sidebar: working, waiting, needing approval or input,
 * plan ready, failed, an unread completion, or a connection problem. A failure counts only until
 * it is read, though a usage limit keeps its label after that.
 */
export function threadHasSidebarStatus(
  thread: ThreadStatusInput,
  localLastVisitedAt: string | undefined,
): boolean {
  const lastVisitedAt = resolveThreadLastVisitedAt(thread.lastVisitedAt, localLastVisitedAt);
  const visited = { ...thread, lastVisitedAt };
  const status = resolveThreadListRowStatus(visited);
  if (status === "failed" || status === "limited") return hasUnseenRunFailure(visited);
  return resolveThreadStatusPill({ thread: visited }) !== null;
}
