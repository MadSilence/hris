"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { uploadUserAvatarAction } from "@/components/modules/organization/modules/profile/actions/uploadUserAvatarAction";
import { ActionStatus } from "@/components/models/ActionStatus";
import { errorCodes } from "@/lib/errors/codes";
import { isPhotoTooBig, shrinkPhoto } from "@/lib/photoFile";

/** Refusals about the file itself: the person picks another, so they read which. */
const ABOUT_THE_FILE: readonly (string | undefined)[] = [
  errorCodes.avatar.AVATAR_FILE_TOO_LARGE,
  errorCodes.avatar.AVATAR_FILE_TYPE_NOT_ALLOWED,
];

/**
 * The person's photo in the welcome: sending a file, and noticing one that came from their phone.
 *
 * @param shrink on a phone a photo over the limit is made smaller; on a computer the person is told
 */
export const useOwnPhoto = ({
  userId,
  avatarUrl,
  shrink,
  onRefreshAction,
}: {
  userId: string;
  /** Undefined until the person is read: the photo they already had did not just arrive. */
  avatarUrl: string | null | undefined;
  shrink: boolean;
  /** Reads the person again; resolved once the new photo is known. */
  onRefreshAction: () => Promise<unknown>;
}) => {
  const t = useTranslations("firstRun");
  const [sending, setSending] = React.useState(false);
  const [problem, setProblem] = React.useState<string | null>(null);
  const [cameFromPhone, setCameFromPhone] = React.useState(false);
  // Another photo is being chosen: the one that is in stays until it is replaced.
  const [replacing, setReplacing] = React.useState(false);

  const known = React.useRef(avatarUrl);
  const sentHere = React.useRef(false);
  React.useEffect(() => {
    if (avatarUrl === known.current) return;
    const wasRead = known.current !== undefined;
    known.current = avatarUrl;
    if (!avatarUrl || !wasRead) return;
    setCameFromPhone(!sentHere.current);
    sentHere.current = false;
    setProblem(null);
    setReplacing(false);
  }, [avatarUrl]);

  const send = async (picked: File | undefined) => {
    if (!picked || sending) return;
    setProblem(null);
    setSending(true);
    const file = shrink ? await shrinkPhoto(picked) : picked;
    if (isPhotoTooBig(file)) {
      setProblem(t("photo.tooBig"));
      setSending(false);
      return;
    }
    // A lost connection rejects the call itself: the step has to stop waiting then too.
    const res = await uploadUserAvatarAction({ userId, file }).catch(() => null);
    if (res?.status === ActionStatus.SUCCESS) {
      sentHere.current = true;
      await onRefreshAction();
      setReplacing(false);
    } else {
      setProblem((ABOUT_THE_FILE.includes(res?.code) && res?.errorMessage) || t("photo.failed"));
    }
    setSending(false);
  };

  return {
    isIn: Boolean(avatarUrl) && !replacing,
    hasPhoto: Boolean(avatarUrl),
    sending,
    problem,
    cameFromPhone,
    send,
    chooseAnother: () => setReplacing(true),
  };
};

export type OwnPhoto = ReturnType<typeof useOwnPhoto>;
