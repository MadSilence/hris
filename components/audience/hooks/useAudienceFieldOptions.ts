"use client";

import type { AudienceValueSource } from "@/components/audience/fieldCatalog";
import type { OptionDTO, ReferenceValueSource } from "@/models/user/fields";
import type { AttributeType } from "@/models/attribute/AttributeType";
import { getCatalogOptions } from "@/models/attribute/managedCatalogs";
import { useDisplayLanguage } from "@/lib/date";
import {
  REFERENCE_ENDPOINTS,
  useReferenceOptions,
} from "@/components/hooks/useReferenceOptions";
import { GROUP_OPTION_SOURCES, usePeopleListFilter } from "@/components/audience/peopleListFilter";

export type AudienceOption = { id: string; label: string };

const isReferenceSource = (source: AudienceValueSource): source is ReferenceValueSource =>
  source in REFERENCE_ENDPOINTS || source === "people";

/**
 * Normalises a field's value options to { id, label }. In a list of people Department, Team and Office come from
 * `/users/group-options` (as the list's Group reads them), other references through `useReferenceOptions`. `known` also
 * holds what is no longer offered, to name a value already chosen.
 */
export function useAudienceFieldOptions(
  source: AudienceValueSource,
  attributeOptions?: OptionDTO[] | null,
  attributeType?: AttributeType | null,
) {
  const language = useDisplayLanguage();
  const inPeopleList = usePeopleListFilter();
  const referenceSource = isReferenceSource(source) ? source : undefined;
  const grouping = inPeopleList && referenceSource ? GROUP_OPTION_SOURCES[referenceSource] : undefined;
  const { options: referenceOptions, known, isLoading, isRead, hasEndpoint } =
    useReferenceOptions(referenceSource, true, grouping);

  if (source === "attributeOptions") {
    // A filter is stored and matched by `id` (`opt:<uuid>`, or the stored code of an enum-like system field), never
    // by label: option text is editable, and matching on it would silently stop matching after a rename.
    const options = (attributeOptions ?? []).map((o) => ({ id: o.id, label: o.label ?? o.value }));
    return { options, known: options, isLoading: false, isRead: true, hasOptions: true };
  }

  if (source === "catalog") {
    // The stored text is the id: a country is kept by its name, a currency by its code, and the
    // filter compares the stored text.
    const options = attributeType
      ? getCatalogOptions(attributeType, language).map((o) => ({ id: o.value, label: o.label }))
      : [];
    return { options, known: options, isLoading: false, isRead: true, hasOptions: true };
  }

  if (!hasEndpoint) {
    return { options: [] as AudienceOption[], known: [] as AudienceOption[], isLoading: false, isRead: false, hasOptions: false };
  }

  return { options: referenceOptions, known, isLoading, isRead, hasOptions: true };
}
