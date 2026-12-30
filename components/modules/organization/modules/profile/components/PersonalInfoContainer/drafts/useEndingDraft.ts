"use client";

import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { terminateUserAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import {
  changedEndFields,
  employmentStateOf,
  endValuesOf,
  rebaseEnd,
  toTerminatePayload,
  type EndValues,
} from "@/components/modules/organization/modules/profile/components/Employment";
import type { User } from "@/models/user/User";
import type { SaveOutcome } from "./saveOutcome";

/**
 * The ending as typed in the Employment card's end block; `draft` is null outside Edit, with no ending ahead, or for a
 * reader who may not manage the person's employment.
 */
export const useEndingDraft = ({ user, mayEdit, isEditing }: { user: User | undefined; mayEdit: boolean; isEditing: boolean }) => {
  const t = useTranslations("organization");
  const [draft, setDraft] = useState<EndValues | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);

  const isEditable = mayEdit && Boolean(user) && employmentStateOf(user!, undefined).ending;
  const record = useMemo(() => (user ? endValuesOf(user) : null), [user]);
  const changeCount = draft && record ? changedEndFields(record, draft).length : 0;

  /** The ending is saved by its own call, which no version guards, so it follows the record whoever changed it. */
  const follow = useCallback((before: User, after: User) => {
    const endsNow = mayEdit && employmentStateOf(after, undefined).ending;
    setDraft((d) => (!endsNow ? null : d ? rebaseEnd(endValuesOf(before), endValuesOf(after), d) : endValuesOf(after)));
  }, [mayEdit]);

  const save = async (): Promise<SaveOutcome> => {
    if (!user || !draft) return "saved";
    const res = await terminateUserAction({ userId: user.id, ...toTerminatePayload(draft, null) });
    if (res.status === ActionStatus.SUCCESS) return "saved";
    if (!res.fieldErrors?.lastWorkingDay) return { refused: res.errorMessage };
    setRefusal(res.fieldErrors.lastWorkingDay);
    return "onField";
  };

  return {
    record,
    draft,
    isEditable,
    changeCount,
    hasError: changeCount > 0 && !draft?.lastDay,
    lastDayError: isEditing && draft ? (draft.lastDay ? refusal : t("profile.employment.lastDayRequired")) : null,
    set: setDraft,
    follow,
    open: (person: User) => {
      setDraft(isEditable ? endValuesOf(person) : null);
      setRefusal(null);
    },
    close: () => {
      setDraft(null);
      setRefusal(null);
    },
    clearRefusals: () => setRefusal(null),
    save,
  };
};
