"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useSavedElsewhere } from "@/components/hooks/useSavedElsewhere";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { ActionStatus } from "@/components/models/ActionStatus";
import { cancelPlannedOvertimeAction, updatePersonOvertimeAction } from "@/components/modules/salary/actions/salaryActions";
import { useInvalidateSalary, usePersonOvertime } from "@/components/modules/salary/hooks";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import {
  overtimeChanged,
  overtimeDraftOf,
  overtimeProblem,
  overtimeTermsOf,
  type OvertimeDraft,
  type OvertimeProblem,
} from "@/models/salary";
import type { User } from "@/models/user/User";
import type { SaveOutcome } from "./saveOutcome";

type OvertimeField = Exclude<OvertimeProblem, null> | "from";
const OVERTIME_FIELDS: OvertimeField[] = ["payKind", "payValue", "timeOffRatio", "leaveTypeId", "from"];

/**
 * The person's overtime terms as edited; `draft` is null outside Edit or for a reader who may not change their pay.
 * Overtime is pay: whoever may see the person's salary reads it, the person their own; changing it is never one's own.
 */
export const useOvertimeDraft = ({ user, isSelf, isEditing }: { user: User | undefined; isSelf: boolean; isEditing: boolean }) => {
  const t = useTranslations("organization");
  const payRights = user?.capabilities?.["PEOPLE.SALARY"] ?? [];
  const mayRead = isSelf || payRights.includes("VIEW");
  const mayEdit = !isSelf && payRights.includes("EDIT");
  const terms = usePersonOvertime(user?.id ?? "", Boolean(user) && mayRead).data;
  const invalidateSalary = useInvalidateSalary(user?.id ?? "");
  const today = useCompanyToday();

  const [draft, setDraft] = useState<OvertimeDraft | null>(null);
  const [from, setFrom] = useState(today);
  const [version, setVersion] = useState<string | null>(null);
  const [refusals, setRefusals] = useState<Partial<Record<OvertimeField, string>>>({});

  // Told of a colleague's save, the person's next one goes over it.
  const elsewhere = useSavedElsewhere(version ?? undefined, terms?.version ?? undefined, () => setVersion(terms?.version ?? null));

  const isChanged = overtimeChanged(draft, terms);

  const errors = useMemo<Partial<Record<OvertimeField, string>>>(() => {
    if (!isEditing || !draft || !isChanged) return {};
    const problem = overtimeProblem(draft);
    if (problem) return { [problem]: t(`profile.overtime.errors.${problem}`) };
    return refusals;
  }, [isEditing, draft, isChanged, refusals, t]);

  const save = async (): Promise<SaveOutcome> => {
    if (!user || !draft) return "saved";
    const res = await updatePersonOvertimeAction({ userId: user.id, terms: overtimeTermsOf(draft), from, version });
    if (res.status !== ActionStatus.SUCCESS) {
      if (isSavedElsewhere(res)) {
        elsewhere.refused(res);
        await invalidateSalary();
      }
      const onField = OVERTIME_FIELDS.filter((field) => res.fieldErrors?.[field]);
      if (onField.length === 0) return { refused: res.errorMessage };
      setRefusals(Object.fromEntries(onField.map((field) => [field, res.fieldErrors![field]])));
      return "onField";
    }
    // Another part of the page may still be refused, and Edit stays open on what was just saved.
    setVersion(res.data?.version ?? null);
    await invalidateSalary();
    return "saved";
  };

  /** The terms that start later are taken back, at once and outside Edit. */
  const cancelPlanned = async () => {
    if (!user) return;
    const res = await cancelPlannedOvertimeAction({ userId: user.id });
    if (res.status !== ActionStatus.SUCCESS) {
      showActionError(res);
      return;
    }
    await invalidateSalary();
    showSuccess(t("profile.overtime.planCancelled"));
  };

  return {
    terms,
    mayEdit,
    draft,
    from,
    isChanged,
    errors,
    set: (next: OvertimeDraft) => {
      setDraft(next);
      setRefusals({});
    },
    setFrom: (day: string) => {
      setFrom(day);
      setRefusals({});
    },
    open: () => {
      setDraft(mayEdit && terms ? overtimeDraftOf(terms.effective) : null);
      setFrom(today);
      setVersion(terms?.version ?? null);
      elsewhere.clear();
      setRefusals({});
    },
    close: () => {
      setDraft(null);
      setRefusals({});
    },
    clearRefusals: () => setRefusals({}),
    save,
    cancelPlanned,
  };
};
