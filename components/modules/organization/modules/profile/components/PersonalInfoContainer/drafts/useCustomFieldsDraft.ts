"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { attributeFieldError, isAttributeEmpty, valueToSave, writtenValueError } from "@/components/modules/attributeField/profile";
import type { Attribute } from "@/models/attribute/Attribute";
import type { User } from "@/models/user/User";
import { attrRowId, customValuesOf, sameValue } from "./customValues";

/**
 * The company's own fields as edited, by attribute id. `attributes` is every one of them, `shown` those the record
 * draws; only the ones the reader may write can change.
 */
export const useCustomFieldsDraft = ({ user, attributes, shown, isEditing }: {
  user: User | undefined;
  attributes: Attribute[];
  shown: Attribute[];
  isEditing: boolean;
}) => {
  const t = useTranslations("organization");
  const [initial, setInitial] = useState<Record<string, unknown>>({});
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const isEditingRef = useRef(isEditing);
  isEditingRef.current = isEditing;

  const saved = useMemo(() => customValuesOf(user?.custom, attributes), [user?.custom, attributes]);

  // New values from the server are the new baseline. An open edit keeps what was typed and follows the rest, or
  // Save would put the old values back.
  const baselineRef = useRef(saved);
  useEffect(() => {
    const before = baselineRef.current;
    baselineRef.current = saved;
    setInitial(saved);
    if (!isEditingRef.current) {
      setDraft(saved);
      return;
    }
    setDraft((typed) => {
      const next = { ...typed };
      for (const id of new Set([...Object.keys(before), ...Object.keys(saved)])) {
        if (sameValue(before[id], typed[id])) next[id] = saved[id];
      }
      return next;
    });
  }, [saved]);

  const editableIds = useMemo(
    () => new Set(attributes.filter((a) => user?.fieldAccess?.[attrRowId(a.id)] === "EDIT").map((a) => a.id)),
    [attributes, user?.fieldAccess],
  );

  /** Those whose draft differs from what was loaded — and that the caller may write. */
  const changedIds = useMemo(
    () => new Set(isEditing
      ? shown
        .filter((a) => editableIds.has(a.id) && !sameValue(valueToSave(a, initial[a.id]), valueToSave(a, draft[a.id])))
        .map((a) => a.id)
      : []),
    [isEditing, shown, editableIds, initial, draft],
  );

  // `required` means "cannot be cleared", the rule the server applies — a field that arrived empty holds nothing up.
  const errors = useMemo(() => {
    const out = new Map<string, string>();
    if (!isEditing) return out;
    for (const attribute of shown) {
      if (!editableIds.has(attribute.id)) continue;
      const error = attributeFieldError(
        t,
        attribute,
        draft[attribute.id],
        !isAttributeEmpty(attribute, initial[attribute.id]),
      ) ?? (changedIds.has(attribute.id) ? writtenValueError(t, attribute, draft[attribute.id], initial[attribute.id]) : null);
      if (error) out.set(attribute.id, error);
    }
    return out;
  }, [isEditing, shown, editableIds, changedIds, draft, initial, t]);

  return {
    initial,
    draft,
    editableIds,
    changedIds,
    errors,
    open: () => setDraft(initial),
    set: (id: string, value: unknown) => setDraft((d) => ({ ...d, [id]: value })),
    undo: (id: string) => setDraft((d) => ({ ...d, [id]: initial[id] })),
    /** The draft went through: it is what the record holds now. */
    settle: () => setInitial(draft),
    /** What Save sends, by attribute id. */
    changes: (): Record<string, unknown> => Object.fromEntries(
      attributes.filter((a) => changedIds.has(a.id)).map((a) => [a.id, valueToSave(a, draft[a.id])]),
    ),
    /** The rows both the reader and somebody else wrote, with different values. */
    clashingRows: (mine: User, theirs: User): string[] => {
      const [was, now] = [customValuesOf(mine.custom, attributes), customValuesOf(theirs.custom, attributes)];
      return attributes
        .filter(({ id }) => changedIds.has(id) && !sameValue(was[id], now[id]) && !sameValue(draft[id], now[id]))
        .map(({ id }) => attrRowId(id));
    },
  };
};

export type CustomFieldsDraft = ReturnType<typeof useCustomFieldsDraft>;
