"use client";

import * as React from "react";
import { ArrowDown01Icon, Delete02Icon, ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { Switch } from "@/components/desact/switch";
import { cn } from "@/lib/cn";
import { SECTION_ICONS, SECTION_ICON_NAMES, sectionIcon, sectionIconName } from "@/lib/sectionIcons";
import { isFixedSection, type DraftSection, type Problem } from "./draft";
import { SensitiveLock } from "./FieldRow";
import { FootAction } from "./SubFields";

const CIRCLE = "flex size-10 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text";

const IconPicker: React.FC<{ section: DraftSection; onPick: (icon: string) => void }> = ({ section, onPick }) => {
  const t = useTranslations("settings.profileFields");
  const [open, setOpen] = React.useState(false);
  const current = sectionIconName(section.icon, section.systemKey);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={t("sectionIcon")} className={cn(CIRCLE, "relative outline-none focus-visible:shadow-focus")}>
          <Icon icon={SECTION_ICONS[current]} size="md" />
          <span className="absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-pill border border-divider bg-card text-secondary">
            <Icon icon={ArrowDown01Icon} className="size-2.5" />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="grid w-auto grid-cols-7 gap-1 p-2">
        {SECTION_ICON_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            aria-label={t(`icons.${name}`)}
            aria-pressed={name === current}
            onClick={() => {
              onPick(name);
              setOpen(false);
            }}
            className={cn(
              "flex size-9 items-center justify-center rounded-control outline-none focus-visible:shadow-focus",
              name === current ? "bg-accent-subtle text-accent-text" : "text-secondary hover:bg-mist",
            )}
          >
            <Icon icon={SECTION_ICONS[name]} className="size-[18px]" />
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};

/** The left side of a section: its icon and name, and — once the name is pressed — what can be changed about it. */
export const SectionHeading: React.FC<{
  id: string;
  section: DraftSection;
  editing: boolean;
  canEdit: boolean;
  problem?: Problem;
  onEdit: () => void;
  onChange: (part: Partial<DraftSection>) => void;
  /** Enter in the name. */
  onDone: () => void;
  onDelete?: () => void;
  /** Only for a section that can be hidden. */
  onHide?: (hidden: boolean) => void;
}> = ({ id, section, editing, canEdit, problem, onEdit, onChange, onDone, onDelete, onHide }) => {
  const t = useTranslations("settings.profileFields");
  const tCommon = useTranslations("common");
  const switchId = React.useId();
  if (!editing) {
    const title = <span className="min-w-0 truncate" title={section.name}>{section.name || t("newSection")}</span>;
    return (
      <div className={cn("flex min-w-0 flex-col gap-2", section.hidden && "justify-between")}>
        <div className={cn("flex h-10 min-w-0 items-center gap-3", section.hidden && "opacity-50")}>
          <span className={CIRCLE}><Icon icon={sectionIcon(section.icon, section.systemKey)} size="md" /></span>
          <h2 id={id} className="flex min-w-0 items-center gap-1.5 text-section-title text-primary">
            {canEdit && !isFixedSection(section) && !section.hidden ? (
              <button
                type="button"
                onClick={onEdit}
                aria-label={t("editSection", { name: section.name })}
                className="flex min-w-0 rounded-control text-left outline-none hover:text-accent-text focus-visible:shadow-focus"
              >
                {title}
              </button>
            ) : title}
            {section.sensitive && <SensitiveLock />}
          </h2>
        </div>
        {problem && <FieldError className="mt-0 pl-[52px]">{t(`problems.${problem}`)}</FieldError>}
        {section.hidden && (canEdit && onHide ? (
          <div>
            <Button type="button" variant="secondary" size="sm" aria-pressed onClick={() => onHide(false)} className="border-accent-ring bg-accent-subtle text-accent-text">
              <Icon icon={ViewOffIcon} size="sm" />
              {t("hidden")}
            </Button>
          </div>
        ) : <span className="text-label font-normal text-tertiary">{t("hidden")}</span>)}
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        <IconPicker section={section} onPick={(icon) => onChange({ icon })} />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <h2 id={id} className="sr-only">{section.name || t("newSection")}</h2>
          <Input
            autoFocus
            value={section.name}
            maxLength={120}
            aria-label={t("sectionName")}
            aria-invalid={Boolean(problem) || undefined}
            onChange={(event) => onChange({ name: event.target.value })}
            onKeyDown={(event) => {
              if (event.key !== "Enter" && event.key !== "Escape") return;
              event.preventDefault();
              if (event.key === "Escape" || section.name.trim()) onDone();
            }}
          />
          {problem && <FieldError className="mt-0">{t(`problems.${problem}`)}</FieldError>}
          {section.id || section.fields.length > 0 ? (
            <div className="flex items-start gap-3">
              <Switch
                id={switchId}
                checked={section.sensitive}
                onCheckedChange={(sensitive) => onChange({ sensitive })}
                aria-describedby={`${switchId}-hint`}
              />
              <div className="flex min-w-0 flex-col">
                <label htmlFor={switchId} className="cursor-pointer text-body font-medium text-primary">{t("sensitive")}</label>
                <span id={`${switchId}-hint`} className="text-label font-normal text-secondary">{t("sensitiveSection")}</span>
              </div>
            </div>
          ) : (
            <p className="text-label font-normal text-secondary">{t("newSectionHint")}</p>
          )}
        </div>
      </div>
      {onHide && (
        <div className="flex flex-col items-start gap-3">
          <Button type="button" variant="secondary" size="sm" onClick={() => onHide(true)}>
            <Icon icon={ViewIcon} size="sm" />
            {t("hideSection")}
          </Button>
          <p className="text-hint text-tertiary">{t("hideSectionHint")}</p>
        </div>
      )}
      {onDelete && <div><FootAction icon={Delete02Icon} label={tCommon("actions.delete")} onClick={onDelete} /></div>}
    </div>
  );
};
