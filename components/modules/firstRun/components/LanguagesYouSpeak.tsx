"use client";

import * as React from "react";

import { languagesOfRecords } from "@/components/modules/languages";
import { Combobox } from "@/components/ui/Combobox";
import { useDisplayLanguage } from "@/lib/date";
import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel, getCatalogOptions } from "@/models/attribute/managedCatalogs";

/**
 * The languages alone, as tags in one field. No level is asked for at the first login; one already given stays with
 * its language, and the person sets the rest on their profile.
 */
export function LanguagesYouSpeak({ id, value, onChange }: { id: string; value: unknown; onChange: (records: unknown) => void }) {
  const language = useDisplayLanguage();
  const spoken = languagesOfRecords(value);
  const options = React.useMemo(
    () => getCatalogOptions(AttributeType.LANGUAGE, language).map((o) => ({ value: o.value, label: o.label })),
    [language],
  );
  // A language stored under a name the list no longer has still shows as a tag.
  const missing = spoken
    .filter((one) => !options.some((o) => o.value === one.language))
    .map((one) => ({ value: one.language, label: catalogLabel(AttributeType.LANGUAGE, one.language, language) }));

  return (
    <Combobox
      multiple
      chips
      id={id}
      className="fr-field fr-field-tags"
      options={missing.length ? [...missing, ...options] : options}
      value={spoken.map((one) => one.language)}
      onChange={(picked) => onChange(picked.map((name) => spoken.find((one) => one.language === name) ?? { language: name }))}
    />
  );
}
