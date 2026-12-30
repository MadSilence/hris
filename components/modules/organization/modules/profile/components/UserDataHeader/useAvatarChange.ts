"use client";

import { useEffect, useRef, useState } from "react";
import { useDeleteUserAvatar } from "@/components/modules/organization/modules/profile/hooks/useDeleteUserAvatar";
import { useUploadUserAvatar } from "@/components/modules/organization/modules/profile/hooks/useUploadUserAvatar";
import type { UpdateUserAvatarSubmission } from "@/components/modules/organization/modules/profile/components/UserDataHeader/modals/UpdateUserAvatarModal";
import { messageForError } from "@/lib/errors/errorMessages";
import type { User } from "@/models/user/User";

/** The header's photo: what it shows now, and the window that changes it. */
export const useAvatarChange = (user: User | undefined, refreshUser: (userId: string) => Promise<unknown>) => {
  const { mutateAsync: uploadAvatar, isPending: isUploading } = useUploadUserAvatar();
  const { mutateAsync: deleteAvatar, isPending: isDeleting } = useDeleteUserAvatar();

  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** The photo just saved, shown before the person is read again; undefined while there is none, null once deleted. */
  const [override, setOverride] = useState<string | null | undefined>(undefined);
  const [version, setVersion] = useState(0);
  const localUrlRef = useRef<string | null>(null);

  const revokeLocalUrl = () => {
    if (!localUrlRef.current) return;
    URL.revokeObjectURL(localUrlRef.current);
    localUrlRef.current = null;
  };
  useEffect(() => revokeLocalUrl, []);

  const change = async (submission: UpdateUserAvatarSubmission) => {
    if (!user?.id) return;
    // The dialog stays open on failure and says why.
    setError(null);
    try {
      if (submission.action === "upload") {
        revokeLocalUrl();
        const localUrl = URL.createObjectURL(submission.file);
        localUrlRef.current = localUrl;
        await uploadAvatar({ userId: user.id, file: submission.file });
        setOverride(localUrl);
      } else {
        await deleteAvatar({ userId: user.id });
        revokeLocalUrl();
        setOverride(null);
      }
      setVersion(Date.now());
      await refreshUser(user.id);
      setIsOpen(false);
    } catch (failure) {
      revokeLocalUrl();
      setOverride(undefined);
      setError(messageForError(failure));
    }
  };

  const raw = override !== undefined ? override : user?.avatarUrl ?? null;
  return {
    url: raw ? withCacheBust(raw, version) : null,
    isBusy: isUploading || isDeleting,
    isOpen,
    error,
    open: () => setIsOpen(true),
    close: () => {
      setError(null);
      setIsOpen(false);
    },
    change,
  };
};

function withCacheBust(url: string, version: number) {
  if (!version || url.startsWith("blob:")) return url;

  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}v=${version}`;
}
