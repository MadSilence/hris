"use client";

import * as React from "react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import { TAG_CLASSES, TAG_COLOR_LABELS, type TagColor } from "@/lib/theme/tags";
import { AddLink } from "./AddLink";
import { newOption, type DraftOption } from "./draft";
import { DragHandle, SortableList } from "./SortableList";

const SWATCHES: (TagColor | null)[] = [null, "berry", "plum", "indigo", "ocean", "teal", "cocoa", "bronze", "gray", "olive"];

const Swatch: React.FC<{ color: TagColor | null; className?: string; crossed?: boolean }> = ({ color, className, crossed }) => (
  <span
    aria-hidden
    className={cn(
      "relative block overflow-hidden rounded-pill",
      color ? TAG_CLASSES[color].chip : "border border-field bg-card",
      className,
    )}
  >
    {crossed && <span className="absolute top-1/2 left-0 h-px w-full -rotate-45 bg-strong" />}
  </span>
);

const ColorDot: React.FC<{ color: TagColor | null; name: string; disabled?: boolean; onChange: (color: TagColor | null) => void }> = ({
  color,
  name,
  disabled,
  onChange,
}) => {
  const t = useTranslations("settings.profileFields");
  const tCommon = useTranslations("common");
  const [open, setOpen] = React.useState(false);
  const word = (one: TagColor | null) => (one ? tCommon(TAG_COLOR_LABELS[one]) : t("noColor"));
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={tCommon("tagColor.optionColor", { option: name, color: word(color) })}
          className="rounded-pill outline-none focus-visible:shadow-focus"
        >
          <Swatch color={color} className="size-[22px]" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="grid w-auto grid-cols-5 gap-2 p-2.5">
        {SWATCHES.map((one) => (
          <button
            key={one ?? "none"}
            type="button"
            aria-label={word(one)}
            aria-pressed={one === color}
            onClick={() => {
              onChange(one);
              setOpen(false);
            }}
            className={cn(
              "rounded-pill outline-none focus-visible:shadow-focus",
              one === color && "ring-2 ring-accent ring-offset-2 ring-offset-card",
            )}
          >
            <Swatch color={one} crossed={!one} className="size-7" />
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};

/** The options of a choice, in their order. A group's own choices have no colours. */
export const OptionsEditor: React.FC<{
  options: DraftOption[];
  onChange: (options: DraftOption[]) => void;
  colors?: boolean;
  invalid?: boolean;
  disabled?: boolean;
}> = ({ options, onChange, colors = true, invalid, disabled }) => {
  const t = useTranslations("settings.profileFields");
  const [added, setAdded] = React.useState<string | null>(null);
  const add = () => {
    const option = newOption();
    setAdded(option.key);
    onChange([...options, option]);
  };
  const change = (key: string, part: Partial<DraftOption>) =>
    onChange(options.map((option) => (option.key === key ? { ...option, ...part } : option)));
  return (
    <div className="flex max-w-[460px] flex-col gap-2">
      <SortableList items={options} onChange={onChange}>
        {(option, sortable, index) => {
          const name = option.value || t("optionNumber", { number: index + 1 });
          return (
            <div ref={sortable.setNodeRef} style={sortable.style} className="flex items-center gap-2.5">
              <DragHandle sortable={sortable} name={name} />
              {colors && <ColorDot color={option.color} name={name} disabled={disabled} onChange={(color) => change(option.key, { color })} />}
              <Input
                value={option.value}
                maxLength={200}
                autoFocus={option.key === added}
                disabled={disabled}
                aria-label={t("optionNumber", { number: index + 1 })}
                aria-invalid={(invalid && !option.value.trim()) || undefined}
                onChange={(event) => change(option.key, { value: event.target.value })}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  if (option.value.trim()) add();
                }}
                className="flex-1"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={disabled || options.length === 1}
                aria-label={t("removeNamed", { name })}
                onClick={() => onChange(options.filter((one) => one.key !== option.key))}
              >
                <Icon icon={Delete02Icon} className="size-[18px]" />
              </Button>
            </div>
          );
        }}
      </SortableList>
      <AddLink label={t("addOption")} onClick={add} disabled={disabled} />
    </div>
  );
};
