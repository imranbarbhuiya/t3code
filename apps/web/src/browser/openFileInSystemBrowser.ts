import type { AssetCreateUrlResult, AssetResource } from "@t3tools/contracts/assets";
import type { ScopedThreadRef } from "@t3tools/contracts/environment";
import type { EnvironmentId } from "@t3tools/contracts/baseSchemas";
import { mediaFileReference } from "@t3tools/client-runtime/media-reference";
import type { AtomCommandResult } from "@t3tools/client-runtime/state/runtime";
import * as Cause from "effect/Cause";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { resolveAssetUrl } from "~/assets/assetUrls";

export const isHtmlFile = (path: string): boolean => /\.html?$/i.test(path);

/** Opens another machine's file through its signed URL, which this machine's browser can reach. */
export async function openFileUrlInSystemBrowser<E>(input: {
  readonly threadRef: ScopedThreadRef;
  readonly filePath: string;
  readonly workspaceRoot: string | undefined;
  readonly httpBaseUrl: string;
  readonly createAssetUrl: (input: {
    readonly environmentId: EnvironmentId;
    readonly input: { readonly resource: AssetResource };
  }) => Promise<AtomCommandResult<AssetCreateUrlResult, E>>;
  readonly openExternal: (url: string) => Promise<void>;
}): Promise<AtomCommandResult<void, E>> {
  const insideWorkspace =
    mediaFileReference(input.filePath, input.workspaceRoot).relativePath !== undefined;
  const asset = await input.createAssetUrl({
    environmentId: input.threadRef.environmentId,
    input: {
      resource: {
        _tag: insideWorkspace ? "workspace-file" : "media-file",
        threadId: input.threadRef.threadId,
        path: input.filePath,
      },
    },
  });
  if (asset._tag === "Failure") return AsyncResult.failure(asset.cause);
  const url = resolveAssetUrl(input.httpBaseUrl, asset.value.relativeUrl);
  if (url === null) {
    return AsyncResult.failure(
      Cause.die(new Error("The environment returned an invalid asset URL.")),
    );
  }
  await input.openExternal(url);
  return AsyncResult.success(undefined);
}
