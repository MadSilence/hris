"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  AiMagicIcon,
  ArrowDown01Icon,
  ArrowRight02Icon,
  CheckmarkCircle02Icon,
  PencilEdit02Icon,
  PlayIcon,
  Tick02Icon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import type { AgentChannel, AnswerBlock } from "../model/types";
import { useAgents } from "../store/agentStore";

type AgentBlock = Extract<AnswerBlock, { kind: "agent" }>;

const CHANNELS: AgentChannel[] = ["inbox", "email", "chat"];

/** "✦ Agent" or "Flow" — the kind of a card, under its name. */
export const KindMark: React.FC<{ agent: boolean; className?: string }> = ({ agent, className }) => {
  const t = useTranslations("assistant.agent");
  return (
    <span className={cn("flex items-center gap-1 text-hint font-medium", agent ? "text-accent-text" : "text-tertiary", className)}>
      {agent && <Icon icon={AiMagicIcon} size="sm" className="size-3.5" />}
      {agent ? t("kindAgent") : t("kindFlow")}
    </span>
  );
};

/** A row of the card: a grey label 110 wide, then what it says — tinted when this version changed it. */
const Row: React.FC<{ label: string; changed?: boolean; children: React.ReactNode }> = ({ label, changed, children }) => (
  <div className="flex items-start gap-3 text-body">
    <span className="w-[110px] shrink-0 py-px text-tertiary">{label}</span>
    <span className={cn("min-w-0 flex-1 text-primary", changed && "rounded-glyph bg-accent-subtle px-[3px] text-accent-text")}>{children}</span>
  </div>
);

/** "Tells you in": the places as checkable rows; at least one stays ticked. */
const ChannelSelect: React.FC<{ value: AgentChannel[]; changed?: boolean; onChange: (value: AgentChannel[]) => void }> = ({
  value,
  changed,
  onChange,
}) => {
  const t = useTranslations("assistant.agent");
  const toggle = (channel: AgentChannel) => {
    const next = value.includes(channel) ? value.filter((c) => c !== channel) : [...value, channel];
    if (next.length > 0) onChange(CHANNELS.filter((c) => next.includes(c)));
  };
  return (
    <Popover>
      <PopoverTrigger className="inline-flex h-8 items-center gap-1.5 rounded-control border border-field bg-card pr-2 pl-2.5 text-body text-primary outline-none hover:bg-subtle focus-visible:shadow-focus data-[state=open]:shadow-focus">
        <span className={cn(changed && "text-accent-text")}>{value.map((c) => t(`channels.${c}`)).join(", ")}</span>
        <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 p-1">
        {CHANNELS.map((channel) => {
          const on = value.includes(channel);
          return (
            <button
              key={channel}
              type="button"
              role="menuitemcheckbox"
              aria-checked={on}
              onClick={() => toggle(channel)}
              className="flex h-9 w-full items-center gap-2.5 rounded-control px-2 text-body text-primary outline-none hover:bg-subtle focus-visible:bg-subtle"
            >
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded-glyph border",
                  on ? "border-accent bg-accent text-on-accent" : "border-strong bg-card",
                )}
              >
                {on && <Icon icon={Tick02Icon} size="sm" className="size-3" />}
              </span>
              <span className="flex-1 text-left">{t(`channels.${channel}`)}</span>
              {channel === "chat" && <small className="text-hint leading-5 text-tertiary">{t("inNoddo")}</small>}
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
};

/**
 * An agent drafted in the chat. Nothing runs until Turn on; a change said in the chat brings a new version and this
 * one folds into a line; once on, the card is a short record with the way to its page.
 */
export const AgentDraftCard: React.FC<{
  block: AgentBlock;
  onChange: (block: AnswerBlock) => void;
  onTestRun: () => void;
  onNavigate?: () => void;
}> = ({ block, onChange, onTestRun, onNavigate }) => {
  const t = useTranslations("assistant.agent");
  const [unfolded, setUnfolded] = React.useState(false);
  const { store } = useAgents();
  const { agent } = block;
  const turnOn = () => {
    const made = store?.turnOn(agent, null);
    onChange({ ...block, state: "on", agentId: made?.id });
  };

  if (block.state === "on") {
    return (
      <div className="flex flex-col gap-1 rounded-card border border-divider bg-canvas px-4 py-3.5">
        <span className="flex items-center gap-2 text-card-title text-primary">
          <Icon icon={CheckmarkCircle02Icon} size="sm" className="size-[18px] text-success" />
          {t("isOn", { name: agent.name })}
        </span>
        <span className="text-label font-normal text-secondary">
          {t("onLine", { watches: agent.watches, channels: agent.tellsIn.map((c) => t(`channels.${c}`)).join(", ") })}
        </span>
        <Link
          href="/automations"
          onClick={onNavigate}
          className="mt-3 inline-flex h-8 w-fit items-center gap-1.5 rounded-control border border-field bg-card px-2.5 text-label text-accent-text no-underline outline-none hover:bg-subtle focus-visible:shadow-focus"
        >
          {t("openInAgents")}
          <Icon icon={ArrowRight02Icon} size="sm" />
        </Link>
      </div>
    );
  }

  if (block.state === "superseded" && !unfolded) {
    return (
      <button
        type="button"
        onClick={() => setUnfolded(true)}
        className="flex h-[42px] items-center gap-2 rounded-tint border border-divider px-3 text-label font-normal text-tertiary outline-none hover:bg-subtle focus-visible:shadow-focus"
      >
        <Icon icon={UserMultipleIcon} size="sm" />
        <span className="flex-1 truncate text-left">
          {block.version === 1 ? t("firstVersion", { name: agent.name }) : t("olderVersion", { name: agent.name, version: block.version })}
        </span>
        <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5" />
      </button>
    );
  }

  const changed = (row: keyof Omit<AgentBlock["agent"], "name">) => block.changed?.includes(row);
  const draft = block.state === "draft";

  return (
    <div className="flex flex-col rounded-card border border-divider bg-card shadow-card">
      <div className="flex items-center gap-3 px-4 py-3.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-accent-subtle">
          <Icon icon={UserMultipleIcon} size="md" className="text-accent" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-card-title text-primary">{agent.name}</span>
          <KindMark agent />
        </span>
        {draft && (
          <span className="flex h-[22px] items-center gap-1 rounded-pill border border-dashed border-disabled px-2 text-hint leading-5 font-semibold text-secondary">
            <Icon icon={PencilEdit02Icon} size="sm" className="size-3" />
            {t("draft")}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-4 px-4 pt-1 pb-4">
        <Row label={t("watches")} changed={changed("watches")}>
          {agent.watches}
        </Row>
        <Row label={t("tellsWhen")} changed={changed("tellsWhen")}>
          {agent.tellsWhen}
        </Row>
        <div className="flex items-center gap-3 text-body">
          <span className="w-[110px] shrink-0 text-tertiary">{t("tellsIn")}</span>
          <ChannelSelect
            value={agent.tellsIn}
            changed={changed("tellsIn")}
            onChange={(tellsIn) => onChange({ ...block, agent: { ...agent, tellsIn } })}
          />
        </div>
      </div>
      {draft && (
        <div className="flex items-center gap-3 border-t border-divider px-4 py-3">
          <span className="w-[145px] text-hint text-tertiary">{t("note")}</span>
          <span className="ml-auto flex items-center gap-3">
            <Button type="button" variant="secondary" size="sm" className="gap-1.5 px-2.5" onClick={onTestRun}>
              <Icon icon={PlayIcon} size="sm" />
              {t("testRun")}
            </Button>
            <Button type="button" size="sm" className="gap-1.5 px-2.5" onClick={turnOn}>
              <Icon icon={Tick02Icon} size="sm" />
              {t("turnOn")}
            </Button>
          </span>
        </div>
      )}
    </div>
  );
};
