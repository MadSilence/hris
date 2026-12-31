"use client";

import * as React from "react";
import { Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { NoResults } from "@/components/feedback/EmptyState";
import { FilterChip } from "@/components/ui/FilterChip";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import { SECTION_ICONS } from "@/lib/sectionIcons";
import { isFixedSection, type DraftField, type DraftSection } from "../draft";
import { TYPE_ICONS, useFieldLook } from "../fieldKinds";
import {
  SINGLE_TEMPLATES,
  TEMPLATE_CATEGORIES,
  TEMPLATE_SECTIONS,
  type SingleTemplate,
  type TemplateCategory,
  type TemplateSection,
} from "./templates";
import { useTemplateFields } from "./useTemplateFields";

type TemplatesDialogProps = {
  sections: DraftSection[];
  onClose: () => void;
  onAddSection: (section: { name: string; icon: string; sensitive: boolean; fields: DraftField[] }) => void;
  /** Fields by the key of the section each goes to. */
  onAddFields: (fields: Map<string, DraftField[]>) => void;
};

/** Ready-made sections and fields. What is added is the company's own from then on. */
export const TemplatesDialog: React.FC<TemplatesDialogProps> = ({ sections, onClose, onAddSection, onAddFields }) => {
  const t = useTranslations("settings.profileFields.templates");
  const tCommon = useTranslations("common");
  const { look, typeName } = useFieldLook();
  const { nameOf, fieldOf } = useTemplateFields();
  const [tab, setTab] = React.useState<"sections" | "fields">("sections");
  const [find, setFind] = React.useState("");
  const [category, setCategory] = React.useState<TemplateCategory | null>(null);
  const [section, setSection] = React.useState<TemplateSection | null>(null);
  const [picked, setPicked] = React.useState<ReadonlyMap<SingleTemplate, string>>(new Map());
  const [asked, setAsked] = React.useState(false);

  const open = sections.filter((one) => !isFixedSection(one) && !one.hidden);
  const homeOf = (field: SingleTemplate) => (open.find((one) => one.systemKey === field.home) ?? open[0])?.key ?? "";
  // Hidden ones and those not saved yet included: the profile has them all the same.
  const taken = new Set(sections.flatMap((one) => one.fields.map((field) => look(field).name.trim().toLowerCase())));
  const word = find.trim().toLowerCase();
  const has = (...texts: string[]) => texts.some((text) => text.toLowerCase().includes(word));
  const fits = (one: { category: TemplateCategory }) => !category || one.category === category;
  const shownSections = TEMPLATE_SECTIONS.filter((one) => fits(one) && has(t(`sections.${one.key}`), ...one.fields.map(nameOf)));
  const shownFields = SINGLE_TEMPLATES.filter((one) => fits(one) && has(nameOf(one), typeName(one.type)));
  const nothing = tab === "sections" ? shownSections.length === 0 : shownFields.length === 0;

  const byPlace = open.flatMap((one) => {
    const count = [...picked.values()].filter((key) => key === one.key).length;
    return count > 0 ? [t("toPlace", { count, name: one.name })] : [];
  });
  const summary = tab === "sections"
    ? section && `${t(`sections.${section.key}`)} · ${t("fieldCount", { count: section.fields.length })}`
    : picked.size > 0 && [t("fieldCount", { count: picked.size }), byPlace.join(", ")].join(" · ");

  const toggle = (field: SingleTemplate) => {
    const next = new Map(picked);
    if (!next.delete(field)) next.set(field, homeOf(field));
    setPicked(next);
  };
  const chosen = tab === "sections" ? section !== null : picked.size > 0;
  const add = () => {
    if (!chosen) return setAsked(true);
    if (tab === "sections") {
      if (!section) return;
      onAddSection({
        name: t(`sections.${section.key}`),
        icon: section.icon,
        sensitive: section.sensitive ?? false,
        fields: section.fields.map((field) => fieldOf(field)),
      });
    } else {
      const fields = new Map<string, DraftField[]>();
      for (const [field, place] of picked) fields.set(place, [...(fields.get(place) ?? []), fieldOf(field)]);
      onAddFields(fields);
    }
  };

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className="flex max-h-[calc(100vh-64px)] flex-col gap-0 rounded-simple-dialog p-0 sm:max-w-[1080px]"
        // What is picked is lost with the window: only its own buttons close it then.
        onInteractOutside={(event) => (section || picked.size > 0) && event.preventDefault()}
      >
        <div className="flex flex-col gap-5 px-8 pt-7 pb-5">
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription className="sr-only">{t("description")}</DialogDescription>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl
              fill={false}
              aria-label={t("title")}
              value={tab}
              onChange={(next) => { setTab(next); setAsked(false); }}
              options={[{ value: "sections", label: t("tabs.sections") }, { value: "fields", label: t("tabs.fields") }]}
            />
            <div className="relative w-[280px]">
              <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tertiary" />
              <Input value={find} inputMode="search" placeholder={t("find")} aria-label={t("find")} onChange={(event) => setFind(event.target.value)} className="pl-9" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <FilterChip tone="accent" noCheck selected={!category} onClick={() => setCategory(null)}>{t("categories.all")}</FilterChip>
            {TEMPLATE_CATEGORIES.map((one) => (
              <FilterChip key={one} tone="accent" noCheck selected={category === one} onClick={() => setCategory(one)}>
                {t(`categories.${one}`)}
              </FilterChip>
            ))}
          </div>
        </div>
        <div className={cn("min-h-0 flex-1 overflow-y-auto px-8", tab === "sections" && "pb-6")}>
          {nothing ? (
            <NoResults variant="panel" />
          ) : tab === "sections" ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shownSections.map((one) => (
                <button
                  key={one.key}
                  type="button"
                  aria-pressed={section === one}
                  onClick={() => setSection(section === one ? null : one)}
                  className={cn(
                    "flex min-w-0 flex-col gap-2.5 rounded-card border bg-card p-4 text-left outline-none focus-visible:shadow-focus",
                    section === one ? "border-accent" : "border-divider hover:border-strong",
                  )}
                >
                  <span className="flex w-full items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-control bg-accent-subtle text-accent-text">
                      <Icon icon={SECTION_ICONS[one.icon]} size="sm" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-record font-semibold text-primary">{t(`sections.${one.key}`)}</span>
                    {section === one
                      ? <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-accent-text" />
                      : <span className="shrink-0 text-label font-normal text-tertiary">{t("fieldCount", { count: one.fields.length })}</span>}
                  </span>
                  <span className="text-label font-normal text-secondary">{one.fields.map(nameOf).join(" · ")}</span>
                </button>
              ))}
            </div>
          ) : (
            <ul className="grid gap-x-8 md:grid-cols-2">
              {shownFields.map((field) => {
                const place = picked.get(field);
                const name = nameOf(field);
                const added = taken.has(name.trim().toLowerCase());
                return (
                  <li key={field.name} className="flex min-h-12 items-center gap-3 border-b border-divider last:border-b-0 md:[&:nth-child(odd):nth-last-child(2)]:border-b-0">
                    <label className={cn("flex min-w-0 flex-1 items-center gap-3", !added && "cursor-pointer")}>
                      {added
                        ? <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-tertiary" />
                        : <Checkbox checked={place !== undefined} onCheckedChange={() => toggle(field)} />}
                      <span className={cn("min-w-0 truncate text-body", added ? "text-tertiary" : "text-primary")}>{name}</span>
                      <span className="flex shrink-0 items-center gap-1.5 text-label font-normal text-tertiary">
                        <Icon icon={TYPE_ICONS[field.type]} size="sm" />
                        {typeName(field.type)}
                      </span>
                    </label>
                    {added && <span className="shrink-0 text-label font-normal text-tertiary">{t("added")}</span>}
                    {place !== undefined && (
                      <SearchableSelect
                        className="w-40 shrink-0"
                        aria-label={t("placeOf", { name })}
                        clearable={false}
                        options={open.map((one) => ({ value: one.key, label: one.name }))}
                        value={place}
                        onChange={(value) => value && setPicked(new Map(picked).set(field, value))}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-divider px-7 pt-4 pb-6">
          {asked && !chosen ? (
            <FieldError className="mt-0 min-w-0">{t(tab === "sections" ? "pickSection" : "pickField")}</FieldError>
          ) : (
            <span role="status" className="min-w-0 truncate text-body text-secondary">{summary || null}</span>
          )}
          <div className="flex shrink-0 gap-2">
            <DialogCancel onClick={onClose}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="button" onClick={add}>
              {tab === "sections" ? t("addSection") : t("addFields", { count: picked.size })}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
