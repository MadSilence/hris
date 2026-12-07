/**
 * Native-select stand-ins for the automations settings' compact pickers:
 *
 *   jest.mock("@/components/modules/automations/settings/conditions/chrome", () => jest.requireActual("@/test/automationPickersMock"));
 */
import * as React from "react";

export type { PickOption } from "@/components/modules/automations/settings/conditions/chrome";

const NONE = "__none__";

export const CompactPick: React.FC<{
  options: { value: string; label: string }[];
  value: string | null;
  onChange: (value: string) => void;
  ariaLabel: string;
  disabled?: boolean;
  pinned?: { label: string; onSelect: () => void } | null;
}> = ({ options, value, onChange, ariaLabel, disabled, pinned }) => (
  <>
    <select aria-label={ariaLabel} disabled={disabled} value={value ?? NONE} onChange={(e) => e.target.value !== NONE && onChange(e.target.value)}>
      <option value={NONE}>-</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    {pinned && (
      <button type="button" onClick={pinned.onSelect}>
        {pinned.label}
      </button>
    )}
  </>
);

export const CompactMultiPick: React.FC<{
  options: { value: string; label: string }[];
  values: string[];
  onChange: (values: string[]) => void;
  ariaLabel: string;
}> = ({ options, values, onChange, ariaLabel }) => (
  <select
    multiple
    aria-label={ariaLabel}
    value={values}
    onChange={(e) => onChange(Array.from(e.target.selectedOptions).map((o) => o.value))}
  >
    {options.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </select>
);
