"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/feedback/ErrorState";
import { NoResults } from "@/components/feedback/EmptyState";
import { SearchBox } from "@/components/ui/SearchBox";
import { FilterChip } from "@/components/ui/FilterChip";
import { StartCard, StartCards, StartCardsSkeleton, StartWindow } from "@/components/ui/StartWindow";
import { useAutomationTemplates } from "@/components/modules/automations/hooks";
import { useAutomationWords } from "./seams";
import { AiPromptField, STEP_TYPE_ICONS, triggerLineIcon } from "@/components/modules/automations/shared";
import type { AutomationTemplate } from "@/models/automations";
import { automationsHref } from "./listModel";
import { useAssistant } from "@/components/providers/AssistantContext";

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
    <StartWindow
      open={open}
      onOpenChange={onOpenChange}
      title={t("newDialog.title")}
      describe={
        <AiPromptField
          value={prompt}
          onChange={setPrompt}
          onSubmit={(value, files) => {
            onOpenChange(false);
            ask(value, files);
          }}
          variant="dialog"
          autoFocus={!atTemplates}
        />
      }
      section={t("newDialog.section")}
      sectionRef={templatesRef}
      chips={templates.data ? [
        { id: null, label: t("newDialog.categories.all") },
        ...categories.map((name) => ({ id: name, label: t(`newDialog.categories.${name}`) })),
      ] : null}
      chip={category}
      onChip={setCategory}
      scratch={{ label: t("newDialog.fromScratch"), onClick: () => router.push(automationsHref.newFromScratch) }}
    >
      {templates.isLoading ? (
        <StartCardsSkeleton />
      ) : templates.error ? (
        <ErrorState error={templates.error} title={t("newDialog.templatesError")} compact onRetry={() => void templates.refetch()} />
      ) : (
        <StartCards>{shown.map((template) => <TemplateCard key={template.key} template={template} canUse />)}</StartCards>
      )}
    </StartWindow>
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
  if (templates.isLoading) return <StartCardsSkeleton />;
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
            <TemplateCard key={template.key} template={template} canUse={canUse} />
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
  const lines = [
    ...(trigger ? [{ icon: triggerLineIcon(trigger), text: words.triggerLine(trigger) }] : []),
    ...(firstStep ? [{
      icon: STEP_TYPE_ICONS[firstStep.type],
      text: isKnownTemplate(template.key) ? t(`newDialog.does.${template.key}`) : words.stepTitle(firstStep),
    }] : []),
  ];
  return (
    <StartCard
      kind={isKnownCategory(template.category) ? t(`newDialog.categories.${template.category}`) : template.category}
      name={template.name}
      lines={lines}
      {...(canUse ? { href: automationsHref.newFromTemplate(template.key) } : {})}
    />
  );
};
