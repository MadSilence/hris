"use client";

import * as React from "react";
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import type { AttributeType } from "@/models/attribute";
import { FIELD_TYPES, TYPE_ICONS, useFieldLook } from "./fieldKinds";

/** The kind of a field: every kind at once, in a grid. */
export const TypePicker: React.FC<{
  value: AttributeType;
  onChange: (type: AttributeType) => void;
  types?: AttributeType[];
  label?: string;
  disabled?: boolean;
  className?: string;
}> = ({ value, onChange, types = FIELD_TYPES, label, disabled, className }) => {
  const t = useTranslations("settings.profileFields");
  const { typeName } = useFieldLook();
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={t("typeOf", { name: label ?? "", type: typeName(value) })}
          className={cn(
            "flex h-9 min-w-0 items-center gap-2 rounded-control border border-field bg-card px-3 text-body text-primary outline-none hover:border-strong focus-visible:border-accent focus-visible:shadow-focus disabled:text-disabled",
            className,
          )}
        >
          <Icon icon={TYPE_ICONS[value]} size="sm" className="shrink-0 text-tertiary" />
          <span className="min-w-0 flex-1 truncate text-left">{typeName(value)}</span>
          <Icon icon={open ? ArrowUp01Icon : ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="grid w-[480px] max-w-[calc(100vw-32px)] grid-cols-3 gap-1 p-2">
        {types.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={type === value}
            onClick={() => {
              onChange(type);
              setOpen(false);
            }}
            className={cn(
              "flex h-[38px] min-w-0 items-center gap-2 rounded-control px-2.5 text-body outline-none focus-visible:shadow-focus",
              type === value ? "bg-accent-subtle text-accent-text" : "text-primary hover:bg-mist",
            )}
          >
            <Icon icon={TYPE_ICONS[type]} className={cn("size-[18px] shrink-0", type === value ? "" : "text-tertiary")} />
            <span className="truncate">{typeName(type)}</span>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};
