"use client";

import * as React from "react";

import { Combobox, type ComboboxOption, type ComboboxProps } from "@/components/ui/Combobox";

export type SearchableOption = ComboboxOption;

/**
 * The product's select, short list or long: the field itself is the search (the shared {@link Combobox}).
 */
export const SearchableSelect: React.FC<{
  options: SearchableOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  /** Shown on the trigger while nothing is chosen. A select's one allowed placeholder. */
  placeholder?: string;
  /** What the open field asks for — "Find a country". */
  findLabel?: string;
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
  findLabel,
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
    findLabel={findLabel}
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
