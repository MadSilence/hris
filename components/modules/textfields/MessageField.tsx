"use client";

import * as React from "react";
import { FieldError } from "@/components/desact/field-error";
import { TokenTextField } from "@/components/modules/automations/settings/tokens";
import type { TextFieldCoverage } from "@/models/textFields";
import { cn } from "@/lib/cn";
import { brokenFields, missingFields, offeredFields, TEXT_FIELDS } from "./coverage";
import { useTextFieldWords } from "./useTextFieldWords";

/**
 * A message to people, with their profile fields in it. Who reads it decides what "/" offers: a template offers every
 * field, one person none, several only what each of them has.
 */
export const MessageField: React.FC<{
  value: string;
  onChange: (value: string) => void;
  /** `template`: nobody in particular; `one`: a single person, so a field makes no sense; `people`: by their coverage. */
  readers: "template" | "one" | "people";
  /** For `people`; null while nobody is chosen. */
  coverage?: TextFieldCoverage[] | null;
  /** The caller's own error; a field somebody lacks comes first. */
  error?: string | null;
  /** On the right of the line under the field. */
  aside?: React.ReactNode;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
}> = ({ readers, coverage = null, error, aside, value, className, "aria-describedby": describedBy, ...field }) => {
  const words = useTextFieldWords();
  const noteId = React.useId();
  const broken = brokenFields(value, coverage);
  const placeholders = readers === "template" ? [...TEXT_FIELDS] : readers === "one" ? [] : offeredFields(coverage);
  const unavailable = readers === "people" ? missingFields(coverage).map((p) => ({ name: p.name, why: words.cantUse(p) })) : [];
  const said = broken[0] ? words.remove(broken[0]) : error;
  const everyName = broken[0]?.names.join(", ");
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <TokenTextField
        {...field}
        multiline
        value={value}
        placeholders={placeholders}
        exampleOf={words.exampleOf}
        unavailable={unavailable}
        broken={Object.fromEntries(broken.map((p) => [p.name, p.names.join(", ") || undefined]))}
        invalid={Boolean(said)}
        aria-describedby={[describedBy, noteId].filter(Boolean).join(" ")}
        className={cn("max-h-[200px] overflow-y-auto", className)}
      />
      <div className="flex items-start justify-between gap-3">
        <div id={noteId} className="min-w-0" title={said && broken[0] ? everyName : undefined}>
          {said ? (
            <FieldError className="mt-0">{said}</FieldError>
          ) : readers === "one" ? null : (
            <p className="text-hint text-tertiary">{words.hint}</p>
          )}
        </div>
        {aside}
      </div>
    </div>
  );
};
