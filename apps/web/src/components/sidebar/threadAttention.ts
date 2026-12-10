import { resolveThreadLastVisitedAt, resolveThreadStatusPill } from "../Sidebar.logic";

type ThreadStatusInput = Parameters<typeof resolveThreadStatusPill>[0]["thread"];

/**
 * Whether a thread shows a status in the sidebar: working, waiting, needing approval or input,
 * plan ready, failed, an unread completion, or a connection problem. Only idle threads show none.
 */
export function threadHasSidebarStatus(
  thread: ThreadStatusInput,
  localLastVisitedAt: string | undefined,
): boolean {
  const lastVisitedAt = resolveThreadLastVisitedAt(thread.lastVisitedAt, localLastVisitedAt);
  return resolveThreadStatusPill({ thread: { ...thread, lastVisitedAt } }) !== null;
}
