"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Label } from "@/components/desact/label";
import { cn } from "@/lib/cn";

/**
 * "Optional" after a field's label (RULES-2026-11-30 § 9): 12/16 400 tertiary, 6 px after the label — never the label's
 * size or weight. For a label that is not a `RequiredLabel` (a checkbox row, a label with its own layout).
 */
export const OptionalMark: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations("common");
  // The space is for whoever reads the label as text ("Note Optional"); the 6 px is the gap the eye sees.
  return (
    <span className={cn("ml-1.5 text-hint font-normal text-tertiary", className)}>
      <span className="sr-only"> </span>
      {t("fields.optional")}
    </span>
  );
};

/**
 * A field label that says when the field is **optional** (RULES-2026-11-30 § 9, 2026-11-30 — it reversed the grey
 * asterisk of 2026-09-09): an optional field carries a quiet "Optional" after its label; a required one carries no
 * mark at all. A field that is pre-filled and cannot be emptied is `required` too — it asks nothing of the reader.
 *
 * **Said once, in one place.** No `(optional)` in a label's words, no "Optional" placeholder — `OptionalMark` is the
 * only way the word reaches a form.
 *
 * Rule: `technical_documentation/ui/FORMS_AND_FIELDS.md` §§ 1, 3.
 */
export const RequiredLabel: React.FC<{
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ htmlFor, required = false, children, className }) => (
  <Label htmlFor={htmlFor} className={className}>
    {children}
    {!required && <OptionalMark />}
  </Label>
);
