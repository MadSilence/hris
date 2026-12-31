"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { IdentityConnectionUpdate } from "@/api/modules/identity/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { saveIdentityConnectionAction } from "@/components/modules/identity/actions";
import { useInvalidateIdentity } from "@/components/modules/identity/hooks";
import { showSuccess } from "@/lib/errors/errorToast";

/** Saves a part of the connection; the rest stays as stored. True once saved. */
export const useSaveConnection = () => {
  const t = useTranslations("settings");
  const invalidate = useInvalidateIdentity();
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const save = async (body: IdentityConnectionUpdate): Promise<boolean> => {
    setSaving(true);
    setError(null);
    const res = await saveIdentityConnectionAction(body);
    if (res.status === ActionStatus.SUCCESS) {
      await invalidate();
      showSuccess(t("identity.sso.saved"));
    } else {
      setError(res.errorMessage ?? null);
    }
    setSaving(false);
    return res.status === ActionStatus.SUCCESS;
  };
  return { save, saving, error, setError };
};
