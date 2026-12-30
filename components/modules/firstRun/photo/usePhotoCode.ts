"use client";

import * as React from "react";
import QRCode from "qrcode";

import { issueAvatarUploadTokenAction } from "@/components/modules/firstRun/actions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { messageForError } from "@/lib/errors/errorMessages";

const POLL_MS = 3000;
const RETRY_MS = 30_000;

/**
 * The code a phone scans to send the photo, always a live one while `shown`: when its time is up a new one takes its
 * place, and one that could not be made is asked for again. The phone cannot tell this tab that it is done, so the tab
 * reads the person again every few seconds.
 */
export const usePhotoCode = (shown: boolean, onRefreshAction: () => unknown) => {
  const [code, setCode] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!shown) return;
    let gone = false;
    let timer: ReturnType<typeof setTimeout>;
    const renew = async () => {
      const res = await issueAvatarUploadTokenAction().catch((e: unknown) => ({
        status: ActionStatus.ERROR,
        errorMessage: messageForError(e),
        data: undefined,
      }));
      if (gone) return;
      if (res.status !== ActionStatus.SUCCESS || !res.data) {
        setCode(null);
        setError(res.errorMessage ?? null);
        timer = setTimeout(renew, RETRY_MS);
        return;
      }
      // The company's own host, which is the only address this token is any use on.
      const url = `${window.location.origin}/m/avatar?token=${encodeURIComponent(res.data.token)}`;
      timer = setTimeout(renew, res.data.expiresInSeconds * 1000);
      const image = await QRCode.toDataURL(url, { width: 336, margin: 0 });
      if (gone) return;
      setError(null);
      setCode(image);
    };
    void renew();
    return () => {
      gone = true;
      clearTimeout(timer);
      setCode(null);
    };
  }, [shown]);

  React.useEffect(() => {
    if (!shown) return;
    const poll = setInterval(() => void onRefreshAction(), POLL_MS);
    return () => clearInterval(poll);
  }, [shown, onRefreshAction]);

  return { code, error };
};
