/**
 * A native-`<select>` stand-in for `SearchableSelect` (jsdom can barely drive cmdk's popover):
 *
 *   jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));
 */
import * as React from "react";
import type { SearchableOption } from "@/components/ui/SearchableSelect/SearchableSelect";

export type { SearchableOption };

export const SearchableSelect: React.FC<{
  options: SearchableOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
  footer?: { label: string; onSelect: () => void } | null;
}> = ({ options, value, onChange, placeholder, id, disabled, "aria-label": ariaLabel, footer }) => (
  <>
  <select
    id={id}
    aria-label={ariaLabel}
    disabled={disabled}
    value={value ?? ""}
    onChange={(e) => onChange(e.target.value || null)}
  >
    <option value="">{placeholder ?? "Select"}</option>
    {options.map((o) => (
      <option key={o.value} value={o.value} disabled={o.disabled}>
        {o.label}
      </option>
    ))}
  </select>
  {footer && <button type="button" onClick={footer.onSelect}>{footer.label}</button>}
  </>
);
