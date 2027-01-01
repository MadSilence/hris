"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Cancel01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FilterChip } from "@/components/ui/FilterChip";
import { AiField, useControlledAiFieldState } from "@/components/modules/assistant";
import { useAssistant } from "@/components/providers/AssistantContext";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError } from "@/lib/errors/errorToast";
import { cn } from "@/lib/cn";
import { createTemplateFromCatalogueAction, saveTemplateAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { useInvalidateLifecycle, useLifecycleCatalogue } from "@/components/modules/lifecycle/hooks";
import type { CatalogueTemplate, ProcessType, Template } from "@/models/lifecycle";
import { PROCESS_TYPES } from "./ongoingModel";
import { templateEditorHref } from "./TemplateCard";
import { useTemplateWords } from "./templateWords";

const DOT = { ONBOARDING: "bg-process-onboarding", OFFBOARDING: "bg-process-offboarding" } as const;
const LABEL = { ONBOARDING: "text-process-onboarding-text", OFFBOARDING: "text-process-offboarding-text" } as const;

/**
 * Add template, the same window as New automation: describe it to noddo AI, take a noddo template, or start from scratch. Draft
 * with AI closes the window and asks noddo in the panel; a template and Start from scratch make the template and open
 * the editor. Nothing is kept on close.
 */
export const AddTemplateWindow: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { ask } = useAssistant();
  const invalidate = useInvalidateLifecycle();
  const catalogue = useLifecycleCatalogue(open);
  const [prompt, setPrompt] = React.useState("");
  const [type, setType] = React.useState<ProcessType | null>(null);
  const [busy, setBusy] = React.useState(false);
  const promptId = React.useId();
  const state = useControlledAiFieldState(prompt, setPrompt);

  React.useEffect(() => {
    if (!open) {
      setPrompt("");
      setType(null);
    }
  }, [open]);

  const openMade = async (result: Promise<{ status: ActionStatus; data?: Template; errorMessage?: string; requestId?: string }>) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await result;
      if (res.status !== ActionStatus.SUCCESS || !res.data) {
        showActionError(res);
        return;
      }
      await invalidate();
      onOpenChange(false);
      router.push(templateEditorHref(res.data.id));
    } finally {
      setBusy(false);
    }
  };

  const shown = (catalogue.data ?? []).filter((tpl) => type === null || tpl.type === type);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        hideClose
        aria-describedby={undefined}
        className="flex h-[836px] max-h-[calc(100dvh-4rem)] flex-col gap-0 bg-card p-0 sm:max-w-[960px]"
      >
        <DialogHeader className="flex-row items-center justify-between gap-4 px-6 pt-6">
          <DialogTitle>{t("lifecyclePage.addTemplate.title")}</DialogTitle>
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" className="text-secondary" aria-label={tCommon("actions.close")}>
              <Icon icon={Cancel01Icon} />
            </Button>
          </DialogClose>
        </DialogHeader>

        <div className="flex shrink-0 flex-col px-6 pt-4">
          <label htmlFor={promptId} className="mb-1.5 text-label text-primary">{t("lifecyclePage.addTemplate.label")}</label>
          <AiField
            state={state}
            takesFiles
            id={promptId}
            size="big"
            label={t("lifecyclePage.addTemplate.label")}
            placeholder={t("lifecyclePage.addTemplate.example")}
            hint={t("lifecyclePage.addTemplate.hint")}
            draft={{ label: t("lifecyclePage.addTemplate.draft"), busyLabel: t("lifecyclePage.addTemplate.draft") }}
            onSend={(text, files) => {
              onOpenChange(false);
              ask(text.trim(), files);
            }}
            autoFocus
          />
        </div>

        <div className="flex shrink-0 flex-col gap-3 px-6 pt-6">
          <h3 className="text-card-title text-primary">{t("lifecyclePage.addTemplate.section")}</h3>
          {!catalogue.isLoading && !catalogue.error ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label={t("lifecyclePage.addTemplate.section")}>
              <FilterChip noCheck selected={type === null} onClick={() => setType(null)}>{t("lifecyclePage.all")}</FilterChip>
              {PROCESS_TYPES.map((value) => (
                <FilterChip key={value} noCheck selected={type === value} onClick={() => setType(value)}>
                  <span aria-hidden className={cn("size-2 rounded-pill", DOT[value])} />
                  {t(`processType.${value}`)}
                </FilterChip>
              ))}
            </div>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4 [mask-image:linear-gradient(to_bottom,black_calc(100%-24px),transparent)]">
          {catalogue.isLoading ? (
            <CatalogueSkeleton />
          ) : catalogue.error ? (
            <ErrorState error={catalogue.error} title={t("lifecyclePage.addTemplate.error")} compact onRetry={() => void catalogue.refetch()} />
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {shown.map((tpl) => (
                <li key={tpl.key} className="flex">
                  <CatalogueCard template={tpl} onPick={() => void openMade(createTemplateFromCatalogueAction(tpl.key))} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <DialogFooter className="shrink-0 border-t border-divider px-6 py-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="secondary" loading={busy}>{t("lifecyclePage.addTemplate.fromScratch")}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {PROCESS_TYPES.map((value) => (
                <DropdownMenuItem
                  key={value}
                  className="cursor-pointer"
                  onClick={() => void openMade(saveTemplateAction({
                    id: null,
                    body: { type: value, name: t("lifecyclePage.addTemplate.scratchName", { type: value }), description: null, items: [] },
                  }))}
                >
                  <span aria-hidden className={cn("size-2 rounded-pill", DOT[value])} />
                  {t(`processType.${value}`)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/** A noddo template: its type, its name, the tasks and their span, and who does them. */
const CatalogueCard: React.FC<{ template: CatalogueTemplate; onPick: () => void }> = ({ template, onPick }) => {
  const t = useTranslations("lifecycle");
  const words = useTemplateWords();
  const span = words.span(template.type, template.dayOffsets);
  const who = words.assignees(template.type, template.assignees);
  return (
    <button
      type="button"
      onClick={onPick}
      data-test="catalogue-card"
      className="flex w-full flex-col gap-2.5 rounded-card border border-divider bg-card p-4 text-left shadow-card transition-colors duration-(--duration-hover) hover:border-strong hover:bg-subtle focus-visible:shadow-focus focus-visible:outline-none"
    >
      <span className={cn("flex items-center gap-1.5 text-label", LABEL[template.type])}>
        <span aria-hidden className={cn("size-2 rounded-pill", DOT[template.type])} />
        {t(`processType.${template.type}`)}
      </span>
      <span className="line-clamp-2 text-card-title text-primary">{template.name}</span>
      <span className="flex items-start gap-2 text-label font-normal text-secondary">
        <Icon icon={Calendar03Icon} size="sm" className="mt-px shrink-0 text-tertiary" />
        {span
          ? t("lifecyclePage.addTemplate.line", { count: template.taskCount, span })
          : t("shared.taskCount", { count: template.taskCount })}
      </span>
      {who ? (
        <span className="flex items-start gap-2 text-label font-normal text-secondary">
          <Icon icon={UserGroupIcon} size="sm" className="mt-px shrink-0 text-tertiary" />
          {who}
        </span>
      ) : null}
    </button>
  );
};

const CatalogueSkeleton: React.FC = () => (
  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-busy="true">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <li key={i} className="flex flex-col gap-2.5 rounded-card border border-divider p-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </li>
    ))}
  </ul>
);
