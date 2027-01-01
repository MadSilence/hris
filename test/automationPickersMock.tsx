/**
 * Native-select stand-ins for the automations settings' compact pickers:
 *
 *   jest.mock("@/components/modules/automations/settings/conditions/chrome", () => jest.requireActual("@/test/automationPickersMock"));
 */
import * as React from "react";

export type { PickOption } from "@/components/modules/automations/settings/conditions/chrome";

const NONE = "__none__";

export const CompactPick: React.FC<{
  id?: string;
  options: { value: string; label: string }[];
  value: string | null;
  onChange: (value: string) => void;
  ariaLabel?: string;
  disabled?: boolean;
  pinned?: { label: string; onSelect: () => void } | null;
}> = ({ id, options, value, onChange, ariaLabel, disabled, pinned }) => (
  <>
    <select id={id} aria-label={ariaLabel} disabled={disabled} value={value ?? NONE} onChange={(e) => e.target.value !== NONE && onChange(e.target.value)}>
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
  id?: string;
  options: { value: string; label: string }[];
  values: string[];
  onChange: (values: string[]) => void;
  ariaLabel?: string;
}> = ({ id, options, values, onChange, ariaLabel }) => (
  <select
    id={id}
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

type ComboboxStandInProps = { id?: string; options: { value: string; label: string }[]; "aria-label"?: string } & (
  | { multiple?: false; value: string | null; onChange: (value: string | null) => void }
  | { multiple: true; value: string[]; onChange: (values: string[]) => void }
);

/** The shared list field as a native select: `jest.mock("@/components/ui/Combobox", …)`. */
export const Combobox: React.FC<ComboboxStandInProps> = (props) => {
  const shared = { id: props.id, options: props.options, ariaLabel: props["aria-label"] };
  return props.multiple ? (
    <CompactMultiPick {...shared} values={props.value} onChange={props.onChange} />
  ) : (
    <CompactPick {...shared} value={props.value} onChange={props.onChange} />
  );
};
