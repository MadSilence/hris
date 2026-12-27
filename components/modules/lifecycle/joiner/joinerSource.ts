"use client";

import { ActionError } from "@/lib/errors/ActionError";
import { useMemo } from "react";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ActionStatus } from "@/components/models/ActionStatus";
import { joinerHandbookPageAction } from "@/components/modules/lifecycle/actions/joinerActions";
import type { HandbookPageView } from "@/models/lifecycle";

/**
 * Where the link page reads what its tasks name — a handbook page, that page's images, HR's files. The joiner reads
 * through the token; HR's preview through its own session and the process. The page itself never knows which.
 */
export type JoinerLinkSource = {
  handbookPage: (pageId: string) => Promise<HandbookPageView>;
  handbookImage: (pageId: string, fileId: string) => Promise<Blob>;
  file: (fileId: string) => Promise<Blob>;
};

/** A POST with the token in the body: the page has no session, so there is no renewal for InternalApiClient to do. */
const postForBlob = async (path: string, token: string): Promise<Blob> => {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.blob();
};

export const tokenSource = (token: string): JoinerLinkSource => ({
  handbookPage: async (pageId) => {
    const res = await joinerHandbookPageAction({ token, pageId });
    if (res.status !== ActionStatus.SUCCESS || !res.data) throw new ActionError(res);
    return res.data;
  },
  handbookImage: (pageId, fileId) => postForBlob(`/api/public/preboarding/pages/${pageId}/files/${fileId}`, token),
  file: (fileId) => postForBlob(`/api/public/preboarding/files/${fileId}`, token),
});

/** HR's preview of a process's link page: everything through the process, in HR's own session. */
export const usePreviewSource = (processId: string): JoinerLinkSource => {
  const { internalApiClient } = useAppDataContext();
  return useMemo(() => {
    const preview = `/lifecycle/processes/${processId}/link/preview`;
    return {
      handbookPage: (pageId) => internalApiClient.get<HandbookPageView>(`${preview}/pages/${pageId}`),
      handbookImage: async (pageId, fileId) =>
        (await internalApiClient.fetch(`${preview}/pages/${pageId}/files/${fileId}`, { method: "GET" })).blob(),
      file: async (fileId) => (await internalApiClient.fetch(`/lifecycle/files/${fileId}/download`, { method: "GET" })).blob(),
    };
  }, [internalApiClient, processId]);
};
