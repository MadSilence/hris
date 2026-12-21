"use client";

import { FC } from "react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import { cn } from "@/lib/cn";

/** The value of a filter that lets everything through. */
export const ANY = "ALL";

/** A filter on a list of requests as a pill with a menu of its values; "Any …" clears it. */
export const RequestFilterMenu: FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}> = ({ label, value, onChange, options }) => {
  const picked = value !== ANY ? options.find((o) => o.value === value)?.label : null;
  return (
    <ChoiceMenu
      label={label}
      options={options}
      value={value}
      onChange={onChange}
      className="max-h-80 w-auto min-w-48"
      trigger={
        <Button type="button" variant="secondary" size="sm" className={cn("rounded-pill", picked && "border-accent text-accent-text")}>
          {picked ?? label}
          <Icon icon={ArrowDown01Icon} size="sm" />
        </Button>
      }
    />
  );
};
