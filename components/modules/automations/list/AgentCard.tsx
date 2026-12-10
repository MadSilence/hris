"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { EyeIcon, UserMultipleIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import type { LocalAgent } from "@/components/modules/assistant";
import { KindLine } from "./KindLine";
import { AutomationStatusBadge } from "@/components/modules/automations/shared";
import { cn } from "@/lib/cn";

export const agentHref = (id: string) => `/automations/agents/${encodeURIComponent(id)}`;

/**
 * An agent on the list, in the card every item of Agents & flows shares: its tile on the accent, the kind mark, what it
 * watches, and the last thing it said — nothing yet while agents do not run.
 */
export const AgentCard: React.FC<{ agent: LocalAgent }> = ({ agent }) => {
  const t = useTranslations("automationsList");
  return (
    <article
      data-test="agent-card"
      className={cn(
        "group @container relative flex h-full flex-col gap-3 rounded-card border border-divider bg-card p-5 shadow-card",
        "transition-shadow duration-(--duration-hover) hover:shadow-raised focus-within:shadow-raised",
      )}
    >
      <Link href={agentHref(agent.id)} aria-label={agent.name} className="absolute inset-0 rounded-card focus-visible:shadow-focus focus-visible:outline-none" />
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3">
        <span className="row-span-2 flex size-10 shrink-0 items-center justify-center rounded-control bg-accent-muted">
          <Icon icon={UserMultipleIcon} size="md" className="text-accent" />
        </span>
        <h3 className="col-start-2 line-clamp-2 text-card-title break-words text-primary">{agent.name}</h3>
        <KindLine agent className="col-start-2 row-start-2 justify-self-start" />
        {/* Under the name on a narrow card, as a flow's status does. */}
        <span className="col-start-3 row-start-1 inline-flex @max-[320px]:col-start-2 @max-[320px]:row-start-2 @max-[320px]:justify-self-end">
          <AutomationStatusBadge status={agent.status === "on" ? "ACTIVE" : "PAUSED"} size="sm" />
        </span>
      </div>
      <p className="flex min-w-0 items-center gap-2 text-body text-secondary">
        <Icon icon={EyeIcon} size="sm" className="shrink-0 text-tertiary" />
        <span className="truncate">{agent.watches}</span>
      </p>
      <div className="mt-auto flex flex-col gap-1 rounded-popover bg-canvas px-3.5 py-3">
        <span className="text-hint font-medium text-secondary">{t("card.lastMessage")}</span>
        <p className="line-clamp-2 text-body text-primary">
          {agent.status === "paused" ? t("card.pausedLine") : t("card.nothingYet")}
        </p>
      </div>
    </article>
  );
};
