"use client";

import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { clearedFieldError } from "@/components/modules/attributeField/profile";
import type { FieldDTO } from "@/models/user/fields";
import type { User } from "@/models/user/User";
import {
  canEditSystemField,
  changedSystemFields,
  clashingSystemFields,
  rebaseSystemDraft,
  systemDraftOf,
  systemFieldProblem,
  systemPatchOf,
  undoSystemField,
  type SystemDraft,
} from "../components/SystemField";

/** The built-in fields as edited; `draft` is null outside Edit. */
export const useSystemFieldsDraft = ({ user, fields, requiredFields, isEditing }: {
  user: User | undefined;
  fields: FieldDTO[];
  requiredFields: ReadonlySet<string>;
  isEditing: boolean;
}) => {
  const t = useTranslations("organization");
  const [draft, setDraft] = useState<SystemDraft | null>(null);
  /** Refusals of the last save tied to one field, by the field's id. */
  const [refusals, setRefusals] = useState<Record<string, string>>({});

  const changedIds = useMemo(
    () => (user ? new Set(changedSystemFields(user, draft)) : new Set<string>()),
    [user, draft],
  );

  const errors = useMemo(() => {
    const out = new Map<string, string>();
    if (!isEditing || !user) return out;
    for (const field of fields) {
      const problem = systemFieldProblem(user, draft, field.id, requiredFields);
      if (problem) out.set(field.id, problem === "email" ? t("profile.validation.email") : clearedFieldError(t, field.label, field.id === "sys:email"));
      else if (refusals[field.id]) out.set(field.id, refusals[field.id]);
    }
    return out;
  }, [isEditing, user, fields, draft, refusals, requiredFields, t]);

  /** Every field the reader left alone takes the newer record's value. */
  const rebase = useCallback(
    (before: User, after: User) => setDraft((d) => (d ? rebaseSystemDraft(before, after, d) : d)),
    [],
  );

  return {
    draft,
    changedIds,
    errors,
    open: (person: User) => {
      setDraft(systemDraftOf(person));
      setRefusals({});
    },
    close: () => {
      setDraft(null);
      setRefusals({});
    },
    update: (change: (draft: SystemDraft) => SystemDraft) => setDraft((d) => (d ? change(d) : d)),
    undo: (id: string) => setDraft((d) => (d && user ? undoSystemField(user, d, id) : d)),
    rebase,
    refuse: setRefusals,
    clearRefusal: (id: string) => {
      if (refusals[id]) setRefusals(({ [id]: _gone, ...rest }) => rest);
    },
    clearRefusals: () => setRefusals({}),
    changes: () => (user ? systemPatchOf(user, draft) : {}),
    /** The fields both the reader and somebody else wrote, with different values. */
    clashingRows: (mine: User, theirs: User): string[] =>
      draft ? clashingSystemFields(mine, theirs, draft).filter((id) => canEditSystemField(theirs, id)) : [],
  };
};

export type SystemFieldsDraft = ReturnType<typeof useSystemFieldsDraft>;
