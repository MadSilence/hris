"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { attributeFieldError, isAttributeEmpty, valueToSave, writtenValueError } from "@/components/modules/attributeField/profile";
import type { Attribute } from "@/models/attribute/Attribute";
import type { User } from "@/models/user/User";
import { mayWrite } from "@/models/user/fields";
import { attrRowId, customValuesOf, sameValue } from "./customValues";

const NOTHING_WAITS: ReadonlyMap<string, unknown> = new Map();

/**
 * The company's own fields as edited, by attribute id. `attributes` is every one of them, `shown` those the record
 * draws; only the ones the reader may write can change, those whose change waits for approval included: such a field is
 * edited from the value that waits (`waiting`, by attribute id), and read as the one still in force.
 */
export const useCustomFieldsDraft = ({ user, attributes, shown, waiting = NOTHING_WAITS, isEditing }: {
  user: User | undefined;
  attributes: Attribute[];
  shown: Attribute[];
  waiting?: ReadonlyMap<string, unknown>;
  isEditing: boolean;
}) => {
  const t = useTranslations("organization");
  const [initial, setInitial] = useState<Record<string, unknown>>({});
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const isEditingRef = useRef(isEditing);
  isEditingRef.current = isEditing;

  /** Refusals of the last save tied to one field, by attribute id. */
  const [refusals, setRefusals] = useState<Record<string, string>>({});

  const held = useMemo(() => customValuesOf(user?.custom, attributes), [user?.custom, attributes]);
  const saved = useMemo(() => ({ ...held, ...Object.fromEntries(waiting) }), [held, waiting]);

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
    () => new Set(attributes.filter((a) => mayWrite(user?.fieldAccess?.[attrRowId(a.id)])).map((a) => a.id)),
    [attributes, user?.fieldAccess],
  );
  const asks = (id: string) => user?.fieldAccess?.[attrRowId(id)] === "ASK";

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
      ) ?? (changedIds.has(attribute.id) ? writtenValueError(t, attribute, draft[attribute.id], initial[attribute.id]) : null)
        ?? refusals[attribute.id];
      if (error) out.set(attribute.id, error);
    }
    return out;
  }, [isEditing, shown, editableIds, changedIds, draft, initial, refusals, t]);

  return {
    initial,
    draft,
    editableIds,
    changedIds,
    errors,
    /** The value in force: a draft that waits for approval is not it, even once saved. */
    valueOf: (id: string) => (asks(id) ? held[id] : initial[id]),
    open: () => {
      setDraft(initial);
      setRefusals({});
    },
    set: (id: string, value: unknown) => {
      setDraft((d) => ({ ...d, [id]: value }));
      setRefusals(({ [id]: _gone, ...rest }) => rest);
    },
    undo: (id: string) => {
      setDraft((d) => ({ ...d, [id]: initial[id] }));
      setRefusals(({ [id]: _gone, ...rest }) => rest);
    },
    refuse: setRefusals,
    /** The changed fields whose new value will wait for approval. */
    asked: (): Attribute[] => attributes.filter((a) =>
      changedIds.has(a.id) && asks(a.id) && !sameValue(valueToSave(a, held[a.id]), valueToSave(a, draft[a.id]))),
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
