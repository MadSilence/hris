"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { clearedFieldError } from "@/components/modules/attributeField/profile";
import type { ProfileChange } from "@/models/profileChanges";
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
  withWaiting,
  type SystemDraft,
} from "../components/SystemField";

const NOTHING_WAITS: readonly ProfileChange[] = [];

/**
 * The built-in fields as edited; `draft` is null outside Edit. A field whose change waits for approval is edited from the
 * value that waits: every record given here is read through it.
 */
export const useSystemFieldsDraft = ({ user: person, fields, requiredFields, waiting = NOTHING_WAITS, isEditing }: {
  user: User | undefined;
  fields: FieldDTO[];
  requiredFields: ReadonlySet<string>;
  waiting?: readonly ProfileChange[];
  isEditing: boolean;
}) => {
  const t = useTranslations("organization");
  const user = useMemo(() => person && withWaiting(person, waiting), [person, waiting]);
  const [draft, setDraft] = useState<SystemDraft | null>(null);
  /** Refusals of the last save tied to one field, by the field's id. */
  const [refusals, setRefusals] = useState<Record<string, string>>({});

  // What waits can arrive after Edit opened. A newer record is the caller's to take in, through `rebase`.
  const openedOver = useRef({ person, user });
  useEffect(() => {
    const before = openedOver.current;
    openedOver.current = { person, user };
    if (before.person !== person || !before.user || !user || before.user === user) return;
    const [was, now] = [before.user, user];
    setDraft((d) => (d ? rebaseSystemDraft(was, now, d) : d));
  }, [person, user]);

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
    (before: User, after: User) => setDraft((d) => (d ? rebaseSystemDraft(withWaiting(before, waiting), withWaiting(after, waiting), d) : d)),
    [waiting],
  );

  return {
    draft,
    /** The record the draft is compared with. */
    base: user,
    changedIds,
    errors,
    open: (opened: User) => {
      setDraft(systemDraftOf(withWaiting(opened, waiting)));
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
    /** The changed fields whose new value will wait for approval. */
    asked: (): FieldDTO[] => {
      if (!person) return [];
      const moved = new Set(changedSystemFields(person, draft));
      return fields.filter((f) => changedIds.has(f.id) && moved.has(f.id) && person.fieldAccess?.[f.id] === "ASK");
    },
    /** The fields both the reader and somebody else wrote, with different values. */
    clashingRows: (mine: User, theirs: User): string[] =>
      draft ? clashingSystemFields(withWaiting(mine, waiting), withWaiting(theirs, waiting), draft).filter((id) => canEditSystemField(theirs, id)) : [],
  };
};

export type SystemFieldsDraft = ReturnType<typeof useSystemFieldsDraft>;
