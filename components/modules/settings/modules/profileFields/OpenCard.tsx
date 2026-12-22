"use client";

import * as React from "react";
import { ArrowDown01Icon, ArrowUp01Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Switch } from "@/components/desact/switch";
import type { SortableApi } from "@/components/utils/SortableRow";
import { AttributeType } from "@/models/attribute";
import { TYPE_ICONS, useFieldLook, type FieldLook } from "./fieldKinds";
import { DragHandle } from "./SortableList";
import { TypePicker } from "./TypePicker";

/** A field opened in place: its name and kind on top, what can be set in the middle, Required and the actions below. */
export const OpenCard: React.FC<{
  look: FieldLook;
  sortable?: SortableApi;
  /** Absent for a field noddo made, whose name stays. */
  onName?: (name: string) => void;
  /** Absent once the field is saved: what people filled in as one kind cannot be read as another. */
  onType?: (type: AttributeType) => void;
  type: AttributeType | null;
  types?: AttributeType[];
  note?: string;
  error?: string | null;
  required: boolean;
  onRequired?: (required: boolean) => void;
  actions?: React.ReactNode;
  onClose: () => void;
  children?: React.ReactNode;
}> = ({ look, sortable, onName, onType, type, types, note, error, required, onRequired, actions, onClose, children }) => {
  const t = useTranslations("settings.profileFields");
  const { typeName } = useFieldLook();
  const requiredId = React.useId();
  const errorId = React.useId();
  return (
    <div
      ref={sortable?.setNodeRef}
      style={sortable?.style}
      data-open-field=""
      className="-mx-4 my-1.5 rounded-card border border-accent bg-card shadow-raised ring-4 ring-accent-subtle"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        event.preventDefault();
        onClose();
      }}
    >
      <div className="flex flex-col gap-4 px-4 pt-3 pb-4">
        <div className="flex items-center gap-2.5">
          {sortable ? <DragHandle sortable={sortable} name={look.name} className="mr-1" /> : <span className="mr-1 w-4 shrink-0" />}
          {onName ? (
            <Input
              autoFocus
              value={look.name}
              maxLength={120}
              aria-label={t("fieldName")}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => onName(event.target.value)}
              className="w-[200px] shrink-0"
            />
          ) : (
            <span className="w-[200px] shrink-0 truncate text-record font-medium text-primary">{look.name}</span>
          )}
          {onType && type ? (
            <TypePicker value={type} onChange={onType} types={types} label={look.name} className="w-[220px] shrink" />
          ) : (
            <span className="flex w-[220px] min-w-0 shrink items-center gap-2 text-body text-tertiary">
              {(type || look.icon) && <Icon icon={type ? TYPE_ICONS[type] : look.icon!} size="sm" className="shrink-0" />}
              <span className="truncate">{type ? typeName(type) : look.text}</span>
            </span>
          )}
          <Button type="button" variant="ghost" size="icon-sm" className="ml-auto bg-mist" aria-label={t("closeField")} onClick={onClose}>
            <Icon icon={ArrowUp01Icon} className="size-[18px]" />
          </Button>
        </div>
        {error && <FieldError id={errorId} className="mt-0 pl-[30px]">{error}</FieldError>}
        {note && (
          <p className="flex items-start gap-1.5 pl-[30px] text-label font-normal text-secondary">
            <Icon icon={InformationCircleIcon} size="sm" className="mt-px shrink-0 text-tertiary" />
            {note}
          </p>
        )}
        {children && <div className="flex flex-col gap-3 pl-[30px]">{children}</div>}
      </div>
      {(onRequired || actions) && (
        <div className="flex min-h-14 items-center justify-between gap-4 border-t border-divider px-4 py-2.5">
          {onRequired ? (
            <label htmlFor={requiredId} className="flex cursor-pointer items-center gap-2.5 text-body text-primary">
              <Switch id={requiredId} checked={required} onCheckedChange={onRequired} />
              {t("required")}
            </label>
          ) : <span />}
          <div className="flex items-center gap-1.5">{actions}</div>
        </div>
      )}
    </div>
  );
};

/** The settings a field seldom needs, folded. */
export const MoreSettings: React.FC<{ children: React.ReactNode; startOpen?: boolean }> = ({ children, startOpen = false }) => {
  const t = useTranslations("settings.profileFields");
  const [open, setOpen] = React.useState(startOpen);
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-fit items-center gap-1.5 rounded-control text-body font-medium text-secondary outline-none hover:text-primary focus-visible:shadow-focus"
      >
        <Icon icon={open ? ArrowUp01Icon : ArrowDown01Icon} size="sm" />
        {t("moreSettings")}
      </button>
      {open && <div className="flex max-w-[520px] flex-col gap-3.5 pb-1">{children}</div>}
    </>
  );
};

/** A switch with what it does under its name. */
export const SwitchLine: React.FC<{ label: string; hint: string; checked: boolean; onChange: (checked: boolean) => void }> = ({
  label,
  hint,
  checked,
  onChange,
}) => {
  const id = React.useId();
  return (
    <div className="flex items-start gap-3">
      <Switch id={id} checked={checked} onCheckedChange={onChange} aria-describedby={`${id}-hint`} />
      <div className="flex min-w-0 flex-col">
        <label htmlFor={id} className="cursor-pointer text-body font-medium text-primary">{label}</label>
        <span id={`${id}-hint`} className="text-label font-normal text-secondary">{hint}</span>
      </div>
    </div>
  );
};
