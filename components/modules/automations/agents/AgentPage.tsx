"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PlayIcon, Tick02Icon, PauseIcon, UserMultipleIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import BackLink from "@/components/layout/BackLink/BackLink";
import { AiField, KindMark, useAgents, useAiFieldState, type AgentFeedLine, type LocalAgent } from "@/components/modules/assistant";
import { useAssistant, useAssistantPageFacts } from "@/components/providers/AssistantContext";
import { AutomationStatusBadge } from "@/components/modules/automations/shared";
import { formatShortDate, useDateFormatter, useDisplayLanguage } from "@/lib/date";
import { automationsHref } from "../list/listModel";

/** A record in the feed: who changed the agent and when, in a thin line. */
const RecordLine: React.FC<{ line: AgentFeedLine }> = ({ line }) => {
  const t = useTranslations("automationsList.agentPage");
  const format = useDateFormatter();
  const when = format(line.at, { style: "medium", hideYear: true });
  return (
    <p className="flex items-center gap-2.5 text-hint leading-5 text-tertiary">
      <span className="h-px flex-1 bg-divider" />
      {line.kind === "paused" ? t("pausedBy", { when }) : t("turnedOn", { when })}
      <span className="h-px flex-1 bg-divider" />
    </p>
  );
};

/** "What it does": how the agent works, beside its feed; it stays in view while the feed scrolls. */
const WhatItDoes: React.FC<{ agent: LocalAgent; onTestRun: () => void }> = ({ agent, onTestRun }) => {
  const t = useTranslations("automationsList.agentPage");
  const tAgent = useTranslations("assistant.agent");
  const language = useDisplayLanguage();
  const rows: [string, string][] = [
    [tAgent("watches"), agent.watches],
    [tAgent("tellsWhen"), agent.tellsWhen],
    [tAgent("tellsIn"), agent.tellsIn.map((c) => tAgent(`channels.${c}`)).join(", ")],
  ];
  return (
    <aside className="sticky top-0 flex w-full flex-col gap-4 rounded-card border border-divider bg-card p-5 shadow-card">
      <div className="flex flex-col gap-1">
        <h2 className="text-card-title text-primary">{t("whatItDoes")}</h2>
        <p className="text-hint text-tertiary">{t("madeInChat", { date: formatShortDate(agent.createdAt, { language }) })}</p>
      </div>
      <dl className="flex flex-col gap-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-0.5">
            <dt className="text-hint text-tertiary">{label}</dt>
            <dd className="text-body text-primary">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-hint text-tertiary">{tAgent("note")}</p>
      <Button type="button" variant="secondary" size="sm" className="w-fit gap-1.5 px-2.5" onClick={onTestRun}>
        <Icon icon={PlayIcon} size="sm" />
        {tAgent("testRun")}
      </Button>
    </aside>
  );
};

/**
 * One agent: what it has said, in the chat look, and what it does on the right. Agents do not run yet, so the feed
 * holds only who turned it on and paused it; a reply goes to noddo in the panel, about this agent.
 */
export const AgentPage: React.FC<{ agentId: string }> = ({ agentId }) => {
  const t = useTranslations("automationsList.agentPage");
  const tAgent = useTranslations("assistant.agent");
  const tChip = useTranslations("assistant.chip");
  const { agents, store } = useAgents();
  const { ask } = useAssistant();
  const field = useAiFieldState();
  const agent = agents.find((a) => a.id === agentId) ?? null;
  useAssistantPageFacts(agent ? { name: agent.name } : null);

  const back = <BackLink parent={{ href: automationsHref.list, label: t("back") }} />;
  if (!agent) {
    return (
      <div className="flex flex-col gap-4">
        {back}
        <EmptyState scene="automations" title={t("notFoundTitle")} description={t("notFoundLine")} />
      </div>
    );
  }

  const paused = agent.status === "paused";
  return (
    <div className="flex h-(--page-fill-height) min-h-0 flex-col gap-4">
      {back}
      <header className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-accent-muted">
          <Icon icon={UserMultipleIcon} size="md" className="text-accent" />
        </span>
        <div className="flex min-w-0 flex-col">
          <div className="flex min-w-0 items-center gap-3">
            <h1 className="truncate font-heading text-page-title text-primary">{agent.name}</h1>
            <AutomationStatusBadge status={paused ? "PAUSED" : "ACTIVE"} size="sm" />
          </div>
          <KindMark agent />
        </div>
        <Button
          type="button"
          variant={paused ? "primary" : "secondary"}
          className="ml-auto gap-1.5"
          onClick={() => store?.setStatus(agent.id, paused ? "on" : "paused")}
        >
          <Icon icon={paused ? Tick02Icon : PauseIcon} size="sm" />
          {paused ? t("turnOn") : t("pause")}
        </Button>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="flex min-h-0 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex max-w-[760px] flex-col gap-4 py-2">
              {agent.feed.map((line) => (
                <RecordLine key={line.id} line={line} />
              ))}
              <EmptyState scene="notifications" title={t("nothingTitle")} description={t("nothingLine")} />
            </div>
          </div>
          <AiField
            state={field}
            takesFiles
            chip={{ label: tChip("named", { name: agent.name }) }}
            placeholder={t("placeholder")}
            onSend={ask}
            className="mx-auto mt-3 w-full max-w-[728px]"
          />
        </section>
        <div className="hidden lg:block">
          <WhatItDoes agent={agent} onTestRun={() => ask(tAgent("testRunAsk"))} />
        </div>
      </div>
    </div>
  );
};
