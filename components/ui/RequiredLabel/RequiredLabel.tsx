"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Label } from "@/components/desact/label";
import { cn } from "@/lib/cn";

/**
 * "Optional" after a field's label, never in the label's size or weight. For a label that is not a `RequiredLabel`
 * (a checkbox row, a label with its own layout).
 */
export const OptionalMark: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations("common");
  // The space is for whoever reads the label as text ("Note Optional").
  return (
    <span className={cn("ml-1.5 text-hint font-normal text-tertiary", className)}>
      <span className="sr-only"> </span>
      {t("fields.optional")}
    </span>
  );
};

/**
 * The star after a required field's label, for the form where nearly every field is optional and saying "Optional"
 * on each would be noise. Always Wine, whatever the company's accent: it marks a rule of the form, not the brand.
 */
export const RequiredMark: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations("common");
  return (
    <span aria-label={t("fields.required")} className={cn("ml-1 font-semibold text-required-mark", className)}>
      *
    </span>
  );
};

/**
 * A field label that marks **optional** fields with a quiet "Optional"; a required one carries no mark. A pre-filled
 * field that cannot be emptied is `required` too.
 *
 * `OptionalMark` is the only way the word reaches a form — no "(optional)" in label text, no "Optional" placeholder.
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
