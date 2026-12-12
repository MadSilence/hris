"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { NoResults } from "@/components/feedback/EmptyState";
import { SearchBox } from "@/components/ui/SearchBox";
import { FilterChip } from "@/components/ui/FilterChip";
import { useAutomationTemplates } from "@/components/modules/automations/hooks";
import { useAutomationWords } from "./seams";
import { AiPromptField, STEP_TYPE_ICONS, triggerLineIcon } from "@/components/modules/automations/shared";
import type { AutomationTemplate } from "@/models/automations";
import { automationsHref } from "./listModel";
import { useAssistant } from "@/components/modules/assistant";

/** The categories of the code's templates, in the dialog's order; a template's `category` is one of these names. */
export const TEMPLATE_CATEGORIES = ["Onboarding", "People", "Celebrations", "Compliance", "Time off", "Offboarding"] as const;
export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

const isKnownCategory = (category: string): category is TemplateCategory =>
  (TEMPLATE_CATEGORIES as readonly string[]).includes(category);

/**
 * The code's templates (`AutomationTemplates.java`), each with one short line of what it does. A template not listed
 * here shows its first step's title instead.
 */
export const TEMPLATE_KEYS = [
  "welcome-email",
  "manager-first-day",
  "onboarding-done",
  "probation-review",
  "contract-ending",
  "department-move",
  "monthly-details",
  "work-anniversary",
  "birthday",
  "document-expiry",
  "long-leave",
  "calendar-by-office",
  "termination-hr",
  "last-day-equipment",
] as const;
type TemplateKey = (typeof TEMPLATE_KEYS)[number];

const isKnownTemplate = (key: string): key is TemplateKey => (TEMPLATE_KEYS as readonly string[]).includes(key);

/**
 * New agent or flow: describe it to noddo, pick a template by category, or start from scratch. Three rows of templates
 * show and the list scrolls inside, fading at its lower edge. Draft with AI closes the dialog and asks noddo in the
 * panel; a template and Start from scratch leave for the editor. Nothing is kept on close.
 */
export const NewAutomationDialog: React.FC<{
  open: boolean;
  /** "Pick a template" on the empty list opens the dialog at the templates. */
  atTemplates?: boolean;
  onOpenChange: (open: boolean) => void;
}> = ({ open, atTemplates = false, onOpenChange }) => {
  const t = useTranslations("automationsList");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { ask } = useAssistant();
  const [prompt, setPrompt] = React.useState("");
  const [category, setCategory] = React.useState<TemplateCategory | null>(null);
  const templatesRef = React.useRef<HTMLDivElement>(null);
  const templates = useAutomationTemplates(open);

  React.useEffect(() => {
    if (!open) {
      setPrompt("");
      setCategory(null);
    }
  }, [open]);

  React.useEffect(() => {
    if (open && atTemplates && templates.data) templatesRef.current?.scrollIntoView?.({ block: "start" });
  }, [open, atTemplates, templates.data]);

  // Only the categories that have a template — a category is never empty.
  const categories = TEMPLATE_CATEGORIES.filter((name) => (templates.data ?? []).some((tpl) => tpl.category === name));
  const shown = (templates.data ?? []).filter((tpl) => category === null || tpl.category === category);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        hideClose
        aria-describedby={undefined}
        className="flex h-[836px] max-h-[calc(100dvh-4rem)] flex-col gap-0 bg-card p-0 sm:max-w-[960px]"
      >
        <DialogHeader className="flex-row items-center justify-between gap-4 px-6 pt-6 pr-6">
          <DialogTitle>{t("newDialog.title")}</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" className="text-secondary" aria-label={tCommon("actions.close")}>
              <Icon icon={Cancel01Icon} />
            </Button>
          </DialogClose>
        </DialogHeader>

        <div className="shrink-0 px-6 pt-4">
          <AiPromptField
            value={prompt}
            onChange={setPrompt}
            onSubmit={(value) => {
              onOpenChange(false);
              ask(value);
            }}
            variant="dialog"
            autoFocus={!atTemplates}
          />
        </div>

        <div ref={templatesRef} className="flex shrink-0 flex-col gap-3 px-6 pt-6">
          <div className="flex items-center gap-3">
            <h3 className="shrink-0 text-card-title text-primary">{t("newDialog.section")}</h3>
            <span aria-hidden className="h-px flex-1 bg-divider" />
          </div>
          {!templates.isLoading && !templates.error ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label={t("newDialog.section")}>
              <FilterChip noCheck selected={category === null} onClick={() => setCategory(null)}>
                {t("newDialog.categories.all")}
              </FilterChip>
              {categories.map((name) => (
                <FilterChip key={name} noCheck selected={category === name} onClick={() => setCategory(name)}>
                  {t(`newDialog.categories.${name}`)}
                </FilterChip>
              ))}
            </div>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4 [mask-image:linear-gradient(to_bottom,black_calc(100%-48px),transparent)]">
          {templates.isLoading ? (
            <TemplatesSkeleton />
          ) : templates.error ? (
            <ErrorState error={templates.error} title={t("newDialog.templatesError")} compact onRetry={() => void templates.refetch()} />
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {shown.map((template) => (
                <li key={template.key} className="flex">
                  <TemplateCard template={template} canUse />
                </li>
              ))}
            </ul>
          )}
        </div>

        <DialogFooter className="shrink-0 border-t border-divider px-6 py-4">
          <Button type="button" variant="secondary" onClick={() => router.push(automationsHref.newFromScratch)}>
            {t("newDialog.fromScratch")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/**
 * The Templates tab of Agents & flows: the same templates as the dialog, searched and by category, on the page. A reader
 * who may not create automations browses them; a card opens nothing they could save.
 */
export const TemplatesTab: React.FC<{ canUse?: boolean }> = ({ canUse = true }) => {
  const t = useTranslations("automationsList");
  const tCommon = useTranslations("common");
  const [category, setCategory] = React.useState<TemplateCategory | null>(null);
  const [search, setSearch] = React.useState("");
  const templates = useAutomationTemplates(true);
  const categories = TEMPLATE_CATEGORIES.filter((name) => (templates.data ?? []).some((tpl) => tpl.category === name));
  const q = search.trim().toLowerCase();
  const shown = (templates.data ?? []).filter(
    (tpl) => (category === null || tpl.category === category) && (!q || tpl.name.toLowerCase().includes(q)),
  );
  if (templates.isLoading) return <TemplatesSkeleton />;
  if (templates.error) {
    return <ErrorState error={templates.error} title={t("newDialog.templatesError")} onRetry={() => void templates.refetch()} />;
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("page.tabs.templates")}>
        <SearchBox searchIn="templates" value={search} onChange={setSearch} aria-label={t("newDialog.search")} />
        <FilterChip noCheck selected={category === null} onClick={() => setCategory(null)}>
          {t("newDialog.categories.all")}
        </FilterChip>
        {categories.map((name) => (
          <FilterChip key={name} noCheck selected={category === name} onClick={() => setCategory(name)}>
            {t(`newDialog.categories.${name}`)}
          </FilterChip>
        ))}
      </div>
      {shown.length === 0 && q ? (
        <NoResults title={tCommon("emptyState.nothingCalled", { query: search.trim() })} />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(max(280px,calc((100%-2rem)/3)),1fr))] gap-4">
          {shown.map((template) => (
            <li key={template.key} className="flex">
              <TemplateCard template={template} canUse={canUse} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/** A template: its category, its name, what starts it and what it does. */
const TemplateCard: React.FC<{ template: AutomationTemplate; canUse: boolean }> = ({ template, canUse }) => {
  const t = useTranslations("automationsList");
  const words = useAutomationWords();
  const trigger = template.definition.trigger;
  const firstStep = template.definition.steps[0] ?? null;
  const card = "flex w-full flex-col gap-2.5 rounded-card border border-divider bg-card p-4 text-left no-underline shadow-card";
  const content = (
    <>
      <span className="text-hint text-tertiary">
        {isKnownCategory(template.category) ? t(`newDialog.categories.${template.category}`) : template.category}
      </span>
      <span className="-mt-1.5 line-clamp-2 text-card-title text-primary">{template.name}</span>
      <span className="flex flex-col gap-1 text-label font-normal text-secondary">
        {trigger ? (
          <span className="flex items-center gap-2">
            <Icon icon={triggerLineIcon(trigger)} size="sm" className="shrink-0 text-tertiary" />
            <span className="truncate">{words.triggerLine(trigger)}</span>
          </span>
        ) : null}
        {firstStep ? (
          <span className="flex items-center gap-2">
            <Icon icon={STEP_TYPE_ICONS[firstStep.type]} size="sm" className="shrink-0 text-tertiary" />
            <span className="truncate">
              {isKnownTemplate(template.key) ? t(`newDialog.does.${template.key}`) : words.stepTitle(firstStep)}
            </span>
          </span>
        ) : null}
      </span>
    </>
  );
  return canUse ? (
    <Link
      href={automationsHref.newFromTemplate(template.key)}
      className={cn(card, "transition-colors duration-(--duration-hover) hover:border-strong hover:bg-subtle focus-visible:shadow-focus focus-visible:outline-none")}
    >
      {content}
    </Link>
  ) : (
    <div className={card}>{content}</div>
  );
};

/** Six cards in the grid's shape while the templates load. */
const TemplatesSkeleton: React.FC = () => (
  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-busy="true">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <li key={i} className="flex flex-col gap-2.5 rounded-card border border-divider p-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </li>
    ))}
  </ul>
);
