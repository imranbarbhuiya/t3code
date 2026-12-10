import { ProviderInstanceId } from "@t3tools/contracts/providerInstance";
import { describe, expect, it } from "vite-plus/test";

import { threadHasSidebarStatus } from "./threadAttention";

const runtime = {
  status: "running" as const,
  providerName: "Codex",
  providerInstanceId: ProviderInstanceId.make("codex"),
  activeRunId: null,
  lastError: null,
  updatedAt: "2026-03-09T10:00:00.000Z",
};
const idleThread = {
  hasActionableProposedPlan: false,
  hasPendingApprovals: false,
  hasPendingUserInput: false,
  interactionMode: "default" as const,
  latestRun: null,
  lastVisitedAt: undefined,
  runtime: null,
};
const finishedThread = {
  ...idleThread,
  latestRun: {
    runId: "turn-1" as never,
    status: "completed" as const,
    assistantMessageId: null,
    requestedAt: "2026-03-09T10:00:00.000Z",
    startedAt: "2026-03-09T10:00:00.000Z",
    completedAt: "2026-03-09T10:05:00.000Z",
  },
  runtime: { ...runtime, status: "completed" as const },
};
const limitedThread = {
  ...finishedThread,
  latestRun: { ...finishedThread.latestRun, status: "failed" as const },
  runtime: { ...runtime, status: "failed" as const, lastErrorClass: "usage_limit" as const },
};

describe("threadHasSidebarStatus", () => {
  it.each([
    ["working", { ...idleThread, runtime }],
    // The runtime reads idle only while background work holds the thread.
    ["waiting", { ...idleThread, runtime: { ...runtime, status: "idle" as const } }],
    ["needing approval", { ...idleThread, hasPendingApprovals: true }],
    ["needing input", { ...idleThread, hasPendingUserInput: true }],
    ["with an unread completion", { ...finishedThread, lastVisitedAt: "2026-03-09T10:04:00.000Z" }],
    [
      "with an unread failure",
      {
        ...finishedThread,
        lastVisitedAt: "2026-03-09T10:04:00.000Z",
        latestRun: { ...finishedThread.latestRun, status: "failed" as const },
        runtime: { ...runtime, status: "failed" as const, lastError: "Failed." },
      },
    ],
    ["at an unread usage limit", { ...limitedThread, lastVisitedAt: "2026-03-09T10:04:00.000Z" }],
  ])("is true for a thread %s", (_, thread) => {
    expect(threadHasSidebarStatus(thread, undefined)).toBe(true);
  });

  it("is false for an idle thread and for a completion already read", () => {
    expect(threadHasSidebarStatus(idleThread, undefined)).toBe(false);
    expect(
      threadHasSidebarStatus(
        { ...finishedThread, lastVisitedAt: "2026-03-09T10:06:00.000Z" },
        undefined,
      ),
    ).toBe(false);
  });

  it("is false for a usage limit already read", () => {
    const thread = { ...limitedThread, lastVisitedAt: "2026-03-09T10:06:00.000Z" };
    expect(threadHasSidebarStatus(thread, undefined)).toBe(false);
  });

  it("uses this client's visit time when the server has none", () => {
    const thread = { ...finishedThread, lastVisitedAt: undefined };
    expect(threadHasSidebarStatus(thread, "2026-03-09T10:04:00.000Z")).toBe(true);
    expect(threadHasSidebarStatus(thread, "2026-03-09T10:06:00.000Z")).toBe(false);
  });
});
