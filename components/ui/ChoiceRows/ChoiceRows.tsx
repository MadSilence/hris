"use client";

import { useId, type ReactNode } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { cn } from "@/lib/cn";

export type ChoiceRow<T extends string> = {
  value: T;
  label: string;
  /** What picking it comes to, under the label. */
  hint?: string;
  /** A field the choice needs, shown inside its row while it is picked. */
  field?: ReactNode;
};

/** One question answered by a stack of outlined rows, the picked one tinted. */
export function ChoiceRows<T extends string>({ label, value, onChange, options, className }: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: ChoiceRow<T>[];
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("space-y-2", className)}>
      <p id={id} className="text-body font-medium text-primary">{label}</p>
      <RadioGroup aria-labelledby={id} value={value} onValueChange={(next) => onChange(next as T)} className="gap-2">
        {options.map((option) => {
          const picked = option.value === value;
          const row = `${id}-${option.value}`;
          return (
            <div key={option.value} className={cn("rounded-(--radius-tint) border", picked ? "border-accent bg-accent-subtle" : "border-field")}>
              <label className="flex cursor-pointer items-start gap-3 px-3.5 py-3">
                <RadioGroupItem
                  value={option.value}
                  className="mt-0.5"
                  aria-labelledby={`${row}-label`}
                  aria-describedby={option.hint ? `${row}-hint` : undefined}
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span id={`${row}-label`} className="text-body font-medium text-primary">{option.label}</span>
                  {option.hint ? <span id={`${row}-hint`} className="text-label font-normal text-tertiary">{option.hint}</span> : null}
                </span>
              </label>
              {picked && option.field ? <div className="px-3.5 pb-3 pl-10.5">{option.field}</div> : null}
            </div>
          );
        })}
      </RadioGroup>
    </div>
  );
}
