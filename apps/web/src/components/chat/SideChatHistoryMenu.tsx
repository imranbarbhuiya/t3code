import type { ScopedThreadRef, ThreadId } from "@t3tools/contracts";
import * as DateTime from "effect/DateTime";
import { T, useGT } from "gt-react";
import { CheckIcon, HistoryIcon } from "lucide-react";

import { useRightPanelStore } from "../../rightPanelStore";
import { useThreadRelationshipShells } from "../../state/entities";
import { formatRelativeTimeLabel } from "../../timestampFormat";
import { Button } from "../ui/button";
import {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemDetail,
  MenuPopup,
  MenuTrigger,
} from "../ui/menu";
import { selectSideChatHistory } from "./sideChatHistory";

/** Lists every side chat of `parentRef`'s thread, so a past one can open again as a tab. */
export function SideChatHistoryMenu(props: {
  readonly parentRef: ScopedThreadRef;
  readonly currentThreadId: ThreadId;
}) {
  const gt = useGT();
  const sideChats = selectSideChatHistory(
    props.parentRef.threadId,
    useThreadRelationshipShells(props.parentRef),
  );
  const nowMs = Date.now();
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="ghost" size="icon-xs" aria-label={gt`Side chat history`} />}
      >
        <HistoryIcon />
      </MenuTrigger>
      <MenuPopup align="end" className="max-h-96 min-w-64 max-w-(--available-width)">
        <MenuGroup>
          <MenuGroupLabel>
            <T>Side chats</T>
          </MenuGroupLabel>
          {sideChats.length === 0 ? (
            <MenuItem disabled>
              <T>No past side chats yet</T>
            </MenuItem>
          ) : (
            sideChats.map((thread) => (
              <MenuItem
                key={thread.id}
                onClick={() =>
                  useRightPanelStore.getState().openThread(props.parentRef, thread.id)
                }
              >
                {thread.id === props.currentThreadId ? (
                  <CheckIcon className="size-3.5" />
                ) : (
                  <span aria-hidden className="size-3.5" />
                )}
                <span className="min-w-0 truncate">{thread.title}</span>
                <MenuItemDetail>
                  {formatRelativeTimeLabel(DateTime.formatIso(thread.updatedAt), nowMs)}
                </MenuItemDetail>
              </MenuItem>
            ))
          )}
        </MenuGroup>
      </MenuPopup>
    </Menu>
  );
}
