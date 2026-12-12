"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AiMagicIcon, Alert02Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useAutomation } from "@/components/modules/automations/hooks";
import { STEP_TYPE_ICONS, triggerLineIcon } from "@/components/modules/automations/shared";
import { useAutomationWords } from "@/components/modules/automations/settings";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { AnswerBlock } from "../model/types";
import { applyProposalAction, dismissProposalAction } from "../actions";

type FlowBlock = Extract<AnswerBlock, { kind: "flowDraft" }>;

/** Steps drawn on the map before the rest are counted: the card is a glance, the editor is the flow. */
const MAP_STEPS = 6;

const Node: React.FC<{ icon: Parameters<typeof Icon>[0]["icon"]; trigger?: boolean; children: React.ReactNode }> = ({
  icon,
  trigger,
  children,
}) => (
  <span
    className={cn(
      "flex h-[34px] w-fit max-w-full items-center gap-2 rounded-tint border px-3 text-label font-normal text-tertiary shadow-raised",
      trigger ? "border-accent-muted bg-accent-subtle" : "border-divider bg-card",
    )}
  >
    <Icon icon={icon} size="sm" className={cn("shrink-0", trigger ? "text-accent" : "text-tertiary")} />
    <span className="truncate">{children}</span>
  </span>
);

const Joint: React.FC = () => <span aria-hidden className="ml-[22px] h-3 w-0.5 bg-strong" />;

/** The small map: the trigger in the company's tint, then each step as a chip, joined by lines. */
const FlowMap: React.FC<{ definition: FlowBlock["definition"] }> = ({ definition }) => {
  const t = useTranslations("assistant.flowCard");
  const words = useAutomationWords(definition);
  const { trigger, conditions, steps } = definition;
  const shown = steps.slice(0, MAP_STEPS);
  return (
    <div role="list" aria-label={t("map")} className="flex flex-col">
      <span role="listitem">
        <Node icon={triggerLineIcon(trigger)} trigger>
          {trigger ? words.triggerTitle(trigger, conditions) : t("noTrigger")}
        </Node>
      </span>
      {shown.map((step) => (
        <React.Fragment key={step.id}>
          <Joint />
          <span role="listitem">
            <Node icon={STEP_TYPE_ICONS[step.type]}>{words.stepTitle(step, definition)}</Node>
          </span>
        </React.Fragment>
      ))}
      {steps.length > shown.length && (
        <p className="mt-2 text-hint text-tertiary">{t("moreSteps", { count: steps.length - shown.length })}</p>
      )}
    </div>
  );
};

/** "On" and when, once the flow opened from this card was turned on in its editor. */
const OnLine: React.FC<{ automationId: string }> = ({ automationId }) => {
  const t = useTranslations("assistant.flowCard");
  const { data } = useAutomation(automationId);
  const short = useShortDates();
  const time = useTimeFormatter();
  if (data?.status !== "ACTIVE") return null;
  return (
    <span className="flex items-center gap-2">
      <StatusBadge status="approved" label={t("on")} />
      {data.enabledAt && (
        <span className="text-hint text-tertiary">
          {t("turnedOn", { day: short.day(data.enabledAt, { lowercase: true }), time: time(data.enabledAt) })}
        </span>
      )}
    </span>
  );
};

/**
 * A flow drafted in the chat. Nothing is created from the chat: Open in editor creates it switched off and opens its
 * editor, where noddo AI goes on with this conversation and Turn on is. Afterwards the card says whether it is on.
 */
export const FlowDraftCard: React.FC<{
  block: FlowBlock;
  onChange: (block: AnswerBlock) => void;
  onNavigate?: () => void;
}> = ({ block, onChange, onNavigate }) => {
  const t = useTranslations("assistant.flowCard");
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  // Once opened, the flow is edited in its editor: the card shows what it is now, not what was drafted.
  const { data: live } = useAutomation(block.state === "opened" ? block.automationId ?? null : null);

  const editorHref = (automationId: string) =>
    `/automations/${automationId}${block.conversationId ? `?chat=${encodeURIComponent(block.conversationId)}` : ""}`;
  const go = (automationId: string) => {
    onNavigate?.();
    router.push(editorHref(automationId));
  };

  const open = async () => {
    if (block.automationId) return go(block.automationId);
    setBusy(true);
    const result = await applyProposalAction(block.proposalId);
    setBusy(false);
    const automationId = result.status === ActionStatus.SUCCESS ? result.data?.automationId : null;
    if (!automationId) {
      onChange({ ...block, state: "failed", failure: result.status === ActionStatus.SUCCESS ? undefined : (result.errorMessage ?? undefined) });
      return;
    }
    onChange({ ...block, state: "opened", automationId });
    go(automationId);
  };

  const dismiss = async () => {
    setBusy(true);
    await dismissProposalAction(block.proposalId);
    setBusy(false);
    onChange({ ...block, state: "dismissed" });
  };

  if (block.state === "dismissed") {
    return <p className="text-hint text-tertiary">{t("dismissed")}</p>;
  }

  const opened = block.state === "opened" && block.automationId;
  return (
    <div
      data-slot="flow-draft-card"
      className="flex w-full max-w-[480px] flex-col gap-4 rounded-card bg-card px-[18px] pt-4 pb-3.5 shadow-card"
    >
      {!opened && (
        <span className="flex items-center gap-1.5 text-hint text-tertiary">
          <Icon icon={AiMagicIcon} size="sm" className="size-3.5 text-accent" />
          {t("drafted")}
        </span>
      )}
      <span className="flex min-w-0 items-center gap-2 text-card-title text-primary">
        <span className="truncate">{live?.name ?? block.name}</span>
        {!opened && <StatusBadge status="draft" label={t("draft")} />}
      </span>
      <FlowMap definition={live?.definition ?? block.definition} />
      {block.state === "failed" && block.failure && (
        <p className="flex items-start gap-2 text-label font-normal text-secondary">
          <Icon icon={Alert02Icon} size="sm" className="mt-px shrink-0 text-tertiary" />
          {block.failure}
        </p>
      )}
      <div className="flex items-center gap-3">
        {opened ? (
          <>
            <OnLine automationId={block.automationId!} />
            <Button type="button" variant="secondary" size="sm" className="ml-auto" onClick={() => go(block.automationId!)}>
              {t("open")}
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="secondary" size="sm" onClick={() => void (busy || dismiss())}>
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
