"use client";

import { errorCodes } from "@/lib/errors/codes";
import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { AiMagicIcon, Alert02Icon, ArrowRight02Icon, CheckListIcon, FlashIcon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionStatus } from "@/components/models/ActionStatus";
import { saveTemplateAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { useInvalidateLifecycle } from "@/components/modules/lifecycle/hooks";
import { cn } from "@/lib/cn";
import type { AnswerBlock, TemplateDraft } from "../model/types";
import { DraftMap } from "./DraftMap";
import { stagesOf, templateWriteOf } from "./templateDraft";

type TemplateBlock = Extract<AnswerBlock, { kind: "templateDraft" }>;

/** Stages drawn before the rest are counted. */
const MAP_STAGES = 6;
/** Names tried before the refusal is shown. */
const NAME_TRIES = 5;

/** Creates the template; a taken name gets a number, since the chat has nowhere to type another. */
const createTemplate = async (draft: TemplateDraft) => {
  let result = await saveTemplateAction({ id: null, body: templateWriteOf(draft) });
  for (let n = 2; n <= NAME_TRIES && result.status !== ActionStatus.SUCCESS && result.code === errorCodes.lifecycle.TEMPLATE_NAME_TAKEN; n++) {
    result = await saveTemplateAction({ id: null, body: templateWriteOf(draft, `${draft.name} (${n})`) });
  }
  return result;
};

/** Who does the tasks, each once: the teams, the manager, the buddy. The person it is about only when nobody else does any. */
const usePeople = (draft: TemplateDraft): string => {
  const t = useTranslations("assistant.templateCard");
  const locale = useLocale();
  const does = (who: TemplateDraft["tasks"][number]["who"]) => draft.tasks.some((task) => task.who === who);
  const people = [
    ...new Set(draft.tasks.flatMap((task) => (task.team ? [task.team] : []))),
    ...(does("MANAGER") ? [t("who.manager")] : []),
    ...(does("BUDDY") ? [t("who.buddy")] : []),
  ];
  if (people.length === 0 && does("NEW_PERSON")) people.push(t(`who.person.${draft.type}`));
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(people);
};

/**
 * A Lifecycle template drafted in the chat. Nothing is created until Open in editor: the editor saves as it goes and
 * needs a template to work on, so opening is what creates it.
 */
export const TemplateDraftCard: React.FC<{
  block: TemplateBlock;
  onChange: (block: AnswerBlock) => void;
  onNavigate?: () => void;
}> = ({ block, onChange, onNavigate }) => {
  const t = useTranslations("assistant.templateCard");
  const router = useRouter();
  const invalidate = useInvalidateLifecycle();
  const [busy, setBusy] = React.useState(false);
  const { template } = block;
  const people = usePeople(template);

  if (block.state === "dismissed") {
    return <p className="text-hint text-tertiary">{t("dismissed", { name: template.name })}</p>;
  }

  const go = (templateId: string) => {
    onNavigate?.();
    router.push(`/processes/templates/${templateId}`);
  };

  const open = async () => {
    setBusy(true);
    const result = await createTemplate(template);
    setBusy(false);
    if (result.status !== ActionStatus.SUCCESS || !result.data) {
      onChange({ ...block, state: "failed", failure: result.errorMessage ?? undefined });
      return;
    }
    const { id, name } = result.data;
    void invalidate();
    onChange({ ...block, state: "opened", templateId: id, failure: undefined, template: { ...template, name } });
    go(id);
  };

  const stages = stagesOf(template);
  const opened = block.state === "opened" && block.templateId ? block.templateId : null;
  return (
    <div
      data-slot="template-draft-card"
      className="flex w-full max-w-[480px] flex-col gap-3 rounded-card bg-card px-[18px] pt-4 pb-3.5 shadow-card"
    >
      {!opened && (
        <span className="flex items-center gap-1.5 text-hint text-tertiary">
          <Icon icon={AiMagicIcon} size="sm" className="size-3.5 text-accent" />
          {t("drafted")}
        </span>
      )}
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate text-card-title text-primary">{template.name}</span>
        <Badge
          data-slot="template-type"
          className={cn(
            "rounded-pill",
            template.type === "OFFBOARDING"
              ? "bg-status-pending-bg text-status-pending-text"
              : "bg-status-approved-bg text-status-approved-text",
          )}
        >
          {t(`type.${template.type}`)}
        </Badge>
        {!opened && <StatusBadge status="draft" label={t("draft")} />}
      </span>
      <DraftMap
        label={t("map")}
        start={{ key: "start", icon: FlashIcon, label: t(`start.${template.type}`) }}
        steps={stages.slice(0, MAP_STAGES).map((stage) => ({
          key: `${stage.key}-${stage.day}`,
          icon: CheckListIcon,
          label: stage.key === "day" ? t("stage.day", { day: stage.day }) : t(`stage.${template.type}.${stage.key}`),
          detail: stage.tasks.length === 1 ? stage.tasks[0].title : t("tasks", { count: stage.tasks.length }),
        }))}
        more={stages.length > MAP_STAGES ? t("moreStages", { count: stages.length - MAP_STAGES }) : null}
      />
      <p className="text-hint text-tertiary">
        {t("summary", {
          count: template.tasks.length,
          days: Math.max(0, ...template.tasks.map((task) => task.day)),
          hasPeople: people ? "yes" : "no",
          people,
        })}
      </p>
      {block.state === "failed" && block.failure && (
        <p className="flex items-start gap-2 text-label font-normal text-secondary">
          <Icon icon={Alert02Icon} size="sm" className="mt-px shrink-0 text-tertiary" />
          {block.failure}
        </p>
      )}
      <div className="mt-1 flex items-center gap-3">
        {opened ? (
          <>
            <StatusBadge status="approved" label={t("saved")} />
            <Button type="button" variant="secondary" size="sm" className="ml-auto" onClick={() => go(opened)}>
              {t("open")}
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => onChange({ ...block, state: "dismissed" })}>
              {t("dismiss")}
            </Button>
            <Button type="button" size="sm" className="ml-auto" loading={busy} loadingLabel={t("opening")} onClick={() => void open()}>
              {t("openInEditor")}
              <Icon icon={ArrowRight02Icon} size="sm" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
