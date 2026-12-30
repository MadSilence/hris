"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";

import { valueToSave } from "@/components/modules/attributeField/profile";
import { WELCOME_QK, useWelcome } from "@/components/modules/firstRun/hooks";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import type { Attribute } from "@/models/attribute/Attribute";
import { choicesToIds, isEmptyValue } from "@/models/attribute/attributeValue";
import {
  ATTR_PREFIX,
  isBlankValue,
  ownEditableAttributes,
  ownSelfDescribedFields,
  SELF_DESCRIBED_KEYS,
  selfDescribedPatch,
  type SelfDescribedField,
} from "./ownFields";

type OwnList = { selfDescribed: SelfDescribedField[]; attributes: Attribute[] };

const NOTHING: Record<string, unknown> = {};
const EMPTY_LIST: OwnList = { selfDescribed: [], attributes: [] };

const written = (attribute: Attribute, value: unknown) => valueToSave(attribute, choicesToIds(attribute.type, value));

/** A field's name in the save request, as a refusal gives it back. */
const requestKey = (key: string): string =>
  key.startsWith(ATTR_PREFIX) ? `attributes.${key.slice(ATTR_PREFIX.length)}` : SELF_DESCRIBED_KEYS[key as SelfDescribedField];

const without = (record: Record<string, string>, key: string): Record<string, string> => {
  if (!(key in record)) return record;
  const { [key]: _gone, ...rest } = record;
  return rest;
};

/**
 * The person's own fields, what they typed into them and what differs from what is stored. Values are keyed as the
 * welcome sends them (`attr:<id>`, `sys:…`). Sending is the caller's.
 *
 * @param blankOnly only the fields still blank, listed once: one filled meanwhile does not leave the form
 */
export const useOwnFields = ({ blankOnly = false }: { blankOnly?: boolean } = {}) => {
  const queryClient = useQueryClient();
  const welcome = useWelcome();
  const groups = useAttributeGroups();

  const [taken, setTaken] = React.useState<OwnList | null>(null);
  const [drafts, setDrafts] = React.useState<Record<string, unknown>>({});
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [refused, setRefused] = React.useState<Record<string, string>>({});

  const listed = React.useMemo<OwnList | null>(
    () =>
      welcome.data && !groups.isLoading
        ? { selfDescribed: ownSelfDescribedFields(welcome.data), attributes: ownEditableAttributes(welcome.data, groups.data) }
        : null,
    [welcome.data, groups.data, groups.isLoading],
  );

  React.useEffect(() => {
    if (!blankOnly || taken || !listed) return;
    const values = welcome.data?.values ?? NOTHING;
    setTaken({
      selfDescribed: listed.selfDescribed.filter((id) => isBlankValue(values[id])),
      attributes: listed.attributes.filter(({ id }) => isBlankValue(values[`${ATTR_PREFIX}${id}`])),
    });
  }, [blankOnly, taken, listed, welcome.data]);

  const list = blankOnly ? taken : listed;
  const { selfDescribed, attributes } = list ?? EMPTY_LIST;
  const stored = blankOnly ? NOTHING : welcome.data?.values ?? NOTHING;
  const values = { ...stored, ...drafts };

  const changedAttributes = (): Record<string, unknown> => {
    const changed: Record<string, unknown> = {};
    for (const attribute of attributes) {
      const now = written(attribute, values[`${ATTR_PREFIX}${attribute.id}`]);
      const before = written(attribute, stored[`${ATTR_PREFIX}${attribute.id}`]);
      if (isEmptyValue(now) && isEmptyValue(before)) continue;
      if (JSON.stringify(now) !== JSON.stringify(before)) changed[attribute.id] = now;
    }
    return changed;
  };

  const refresh = React.useCallback(() => queryClient.invalidateQueries({ queryKey: WELCOME_QK }), [queryClient]);

  return {
    welcome,
    /** False until the list is known. */
    ready: list !== null,
    selfDescribed,
    attributes,
    isEmpty: selfDescribed.length + attributes.length === 0,
    values,
    stored,
    setValue: (key: string, value: unknown) => {
      setDrafts((current) => ({ ...current, [key]: value }));
      setRefused((current) => without(current, requestKey(key)));
    },
    /** What moved, in the two shapes the profile's saves take; either may be empty. */
    changes: () => ({ own: selfDescribedPatch(selfDescribed, values, stored), attributes: changedAttributes() }),
    hasErrors: Object.keys(errors).length > 0,
    setError: (key: string, error: string | null) =>
      setErrors((current) => (error ? { ...current, [key]: error } : without(current, key))),
    refusalOf: (key: string): string | undefined => refused[requestKey(key)],
    /** Puts a refusal at its fields; false when it names none of them. */
    refuse: (fieldErrors: Record<string, string> | undefined): boolean => {
      const keys = [...selfDescribed, ...attributes.map(({ id }) => `${ATTR_PREFIX}${id}`)].map(requestKey);
      if (!keys.some((key) => fieldErrors?.[key])) return false;
      setRefused(fieldErrors ?? {});
      return true;
    },
    clearRefusals: () => setRefused({}),
    /** Reads what is stored again: a later save compares with it, or an answer cleared then looks unchanged. */
    refresh,
  };
};

export type OwnFields = ReturnType<typeof useOwnFields>;
