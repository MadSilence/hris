"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionStatus } from "@/components/models/ActionStatus";
import { answered } from "@/lib/errors/answered";
import { createAutomationAction } from "@/components/modules/automations/actions/automationActions";
import { useAutomation, useInvalidateAutomations } from "@/components/modules/automations/hooks";
import { STEP_TYPE_ICONS, triggerLineIcon } from "@/components/modules/automations/shared";
import { useAutomationWords } from "@/components/modules/automations/settings";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import type { AnswerBlock } from "@/models/assistant";
import { DraftCard } from "./DraftCard";
import { DraftMap } from "./DraftMap";

type FlowBlock = Extract<AnswerBlock, { kind: "flowDraft" }>;

/** Steps drawn on the map before the rest are counted: the card is a glance, the editor is the flow. */
const MAP_STEPS = 6;

const FlowMap: React.FC<{ definition: FlowBlock["definition"] }> = ({ definition }) => {
  const t = useTranslations("assistant.flowCard");
  const words = useAutomationWords(definition);
  const { trigger, conditions, steps } = definition;
  return (
    <DraftMap
      label={t("map")}
      start={{ key: "trigger", icon: triggerLineIcon(trigger), label: trigger ? words.triggerTitle(trigger, conditions) : t("noTrigger") }}
      steps={steps.slice(0, MAP_STEPS).map((step) => ({
        key: step.id,
        icon: STEP_TYPE_ICONS[step.type],
        label: words.stepTitle(step, definition),
      }))}
      more={steps.length > MAP_STEPS ? t("moreSteps", { count: steps.length - MAP_STEPS }) : null}
    />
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
  const invalidate = useInvalidateAutomations();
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
    const result = await answered(createAutomationAction({ name: block.name, definition: block.definition }));
    setBusy(false);
    if (result.status !== ActionStatus.SUCCESS || !result.data) {
      onChange({ ...block, state: "failed", failure: result.errorMessage ?? undefined });
      return;
    }
    void invalidate();
    onChange({ ...block, state: "opened", automationId: result.data.id, failure: undefined });
    go(result.data.id);
  };

  if (block.state === "dismissed") {
    return <p className="text-hint text-tertiary">{t("dismissed")}</p>;
  }

  const opened = block.state === "opened" ? block.automationId : undefined;
  return (
    <DraftCard
      slot="flow-draft-card"
      title={live?.name ?? block.name}
      opening={busy}
      failure={block.state === "failed" ? block.failure : undefined}
      onDismiss={() => onChange({ ...block, state: "dismissed" })}
      onOpen={() => void open()}
      opened={opened ? { status: <OnLine automationId={opened} />, onOpen: () => go(opened) } : null}
    >
      <FlowMap definition={live?.definition ?? block.definition} />
    </DraftCard>
  );
};
