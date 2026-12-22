"use client";

import { useId } from "react";
import { Label } from "@/components/desact/label";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";

type Props<T extends string> = {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
};

/** One question of a unit dialog: what happens to its sub-units, or to its people. */
export function UnitChoice<T extends string>({ label, value, onChange, options }: Props<T>) {
  const id = useId();
  return (
    <div className="space-y-2">
      <Label id={id}>{label}</Label>
      <RadioGroup aria-labelledby={id} value={value} onValueChange={(next) => onChange(next as T)}>
        {options.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <RadioGroupItem value={option.value} id={`${id}-${option.value}`} />
            <Label htmlFor={`${id}-${option.value}`} className="mb-0 cursor-pointer font-normal">
              {option.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}
