import type { AssetResource } from "@t3tools/contracts/assets";
import { EnvironmentId, ThreadId } from "@t3tools/contracts/baseSchemas";
import * as Cause from "effect/Cause";
import * as AsyncResult from "effect/reactivity/AsyncResult";
import { describe, expect, it } from "vite-plus/test";

import { isHtmlFile, openFileUrlInSystemBrowser } from "./openFileInSystemBrowser";

const threadRef = {
  environmentId: EnvironmentId.make("remote"),
  threadId: ThreadId.make("thread-1"),
};

function open(filePath: string, fail = false) {
  const resources: AssetResource[] = [];
  const opened: string[] = [];
  const result = openFileUrlInSystemBrowser({
    threadRef,
    filePath,
    workspaceRoot: "/repo",
    httpBaseUrl: "http://10.0.0.5:3773",
    createAssetUrl: async ({ input }) => {
      resources.push(input.resource);
      return fail
        ? AsyncResult.failure(Cause.fail("missing"))
        : AsyncResult.success({ relativeUrl: "/api/assets/token/page.html", expiresAt: 1 });
    },
    openExternal: async (url) => {
      opened.push(url);
    },
  });
  return { resources, opened, result };
}

describe("isHtmlFile", () => {
  it("accepts HTML files only", () => {
    expect(["/a/page.html", "b.HTM"].every(isHtmlFile)).toBe(true);
    expect(["report.pdf", "page.html.ts", "html"].some(isHtmlFile)).toBe(false);
  });
});

describe("openFileUrlInSystemBrowser", () => {
  it("opens the signed URL on the environment's own address", async () => {
    const run = open("/repo/docs/page.html");
    expect((await run.result)._tag).toBe("Success");
    expect(run.opened).toEqual(["http://10.0.0.5:3773/api/assets/token/page.html"]);
    expect(run.resources).toEqual([
      { _tag: "workspace-file", threadId: "thread-1", path: "/repo/docs/page.html" },
    ]);
  });

  it("asks for a file outside the workspace as a host file", async () => {
    const run = open("/tmp/page.html");
    await run.result;
    expect(run.resources[0]?._tag).toBe("media-file");
  });

  it("opens nothing when the file cannot be signed", async () => {
    const run = open("/repo/gone.html", true);
    expect((await run.result)._tag).toBe("Failure");
    expect(run.opened).toEqual([]);
  });
});
