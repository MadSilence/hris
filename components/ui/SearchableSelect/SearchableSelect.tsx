"use client";

import * as React from "react";

import { Combobox, type ComboboxOption, type ComboboxProps } from "@/components/ui/Combobox";

export type SearchableOption = ComboboxOption;

/**
 * A select for a list nobody can scan — countries, time zones — where the reader can already name what they want.
 * Deliberately not a replacement for `Select`: a short list is better as a plain select. The field itself is the
 * search (the shared {@link Combobox}).
 */
export const SearchableSelect: React.FC<{
  options: SearchableOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  /** Shown on the trigger while nothing is chosen. A select's one allowed placeholder. */
  placeholder?: string;
  /** Sentence for the empty result. */
  emptyLabel?: string;
  /** Clicking the chosen option again clears it. Off where the field must hold a value. */
  clearable?: boolean;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  /** A row pinned under the list ("New folder…"). */
  footer?: ComboboxProps["footer"];
  /** The text the closed field shows, over the chosen label. */
  displayLabel?: ComboboxProps["displayLabel"];
}> = ({
  options,
  value,
  onChange,
  placeholder,
  emptyLabel,
  clearable = true,
  id,
  disabled,
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  footer,
  displayLabel,
}) => (
  <Combobox
    options={options}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    emptyLabel={emptyLabel}
    clearable={clearable}
    id={id}
    disabled={disabled}
    className={className}
    aria-label={ariaLabel}
    invalid={ariaInvalid}
    footer={footer}
    displayLabel={displayLabel}
  />
);
