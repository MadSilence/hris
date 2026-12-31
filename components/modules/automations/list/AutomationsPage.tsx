"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { Icon } from "@/components/desact/icon";
import { Activity01Icon } from "@hugeicons/core-free-icons";
import { useAgents } from "@/components/modules/assistant";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { useAutomations } from "@/components/modules/automations/hooks";
import { inScope } from "./listModel";
import { useCanAccess } from "@/components/auth/useAccess";
import { ActivityTab, isActivityChip } from "@/components/modules/automations/activity";
import { AutomationsListContainer } from "./AutomationsListContainer";
import { NewAutomationDialog, TemplatesTab } from "./NewAutomationDialog";
import PageTitle from "@/components/layout/PageTitle";
import { useHint } from "@/components/modules/hints";

type Tab = "mine" | "company" | "templates" | "activity";

/* This page's track stands taller than the shared one, with darker words on the unpicked tabs. */
const TRACK_TAB = "group h-8 gap-1.5 px-3.5 text-secondary";
const TRACK_COUNT = "font-normal text-tertiary tabular-nums group-data-[state=active]:text-current";

const tabOf = (value: string | null, canManage: boolean): Tab =>
  value === "activity" || value === "templates" ? value : value === "company" && canManage ? "company" : "mine";

/**
 * Sidebar → Agents & flows: the header, the tabs Mine · Company · Templates, then Activity apart, and the tab. The address
 * carries the tab and Activity's deep link — `?tab=activity&automation=<id>&run=<id>` (`&chip=FAILED&why=1` from a
 * card's "See why").
 *
 * Gated by the page (`SETTINGS.AUTOMATIONS` VIEW); MANAGE decides Create, the menus, the card buttons and the Company
 * tab — without it a reader sees what they own and the templates.
 */
export const AutomationsPage: React.FC = () => {
  const t = useTranslations("automationsList");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const canManage = useCanAccess("SETTINGS.AUTOMATIONS", "MANAGE");

  const tab: Tab = tabOf(params.get("tab"), canManage);
  const { agents } = useAgents();
  const { user: viewer } = useCurrentUser();
  const all = useAutomations();
  const mineCount = inScope(all.data ?? [], "mine", viewer?.id).length + agents.length;
  const companyCount = (all.data ?? []).length;
  const createHint = useHint("describe-flow", canManage && Boolean(all.data) && mineCount === 0);
  const automationId = params.get("automation");
  const runId = params.get("run");
  const chip = params.get("chip");

  const [newOpen, setNewOpen] = React.useState(false);
  const [atTemplates, setAtTemplates] = React.useState(false);

  /** Rewrites the address in place: `null` removes a parameter. */
  const setParams = React.useCallback(
    (changes: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(changes).forEach(([key, value]) => (value === null ? next.delete(key) : next.set(key, value)));
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  const openNew = (templates: boolean) => {
    setAtTemplates(templates);
    setNewOpen(true);
  };

  return (
    <div className="flex w-full flex-col gap-5">
      <header className="mb-2 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <PageTitle>{t("page.title")}</PageTitle>
          <p className="text-body text-tertiary">{t("page.description")}</p>
          {!canManage ? <p className="mt-2 text-body text-tertiary">{t("page.viewOnly")}</p> : null}
        </div>
        {canManage ? (
          <Button glyph="add" type="button" {...createHint} onClick={() => openNew(false)}>
            {t("page.add")}
          </Button>
        ) : null}
      </header>

      <Tabs
        value={tab}
        onValueChange={(value) =>
          setParams(
            value === "activity"
              ? { tab: "activity", view: null }
              : { tab: value === "mine" ? null : value, view: null, automation: null, run: null, chip: null, why: null },
          )
        }
      >
        <div className="flex items-center gap-4.5">
          <TabsList aria-label={t("page.tabs.label")} className="gap-0.5">
            <TabsTrigger value="mine" className={TRACK_TAB}>
              {t("page.tabs.mine")}
              <span className={TRACK_COUNT}>{mineCount}</span>
            </TabsTrigger>
            {canManage ? (
              <TabsTrigger value="company" className={TRACK_TAB}>
                {t("page.tabs.company")}
                <span className={TRACK_COUNT}>{companyCount}</span>
              </TabsTrigger>
            ) : null}
            <TabsTrigger value="templates" className={TRACK_TAB}>
              {t("page.tabs.templates")}
            </TabsTrigger>
          </TabsList>
          <span aria-hidden className="h-7 w-px shrink-0 bg-divider" />
          {/* Activity is another kind of page, so it sits outside the track: plain text with its icon, the pill only when open. */}
          <TabsList aria-label={t("page.tabs.activity")} className="bg-transparent p-0">
            <TabsTrigger value="activity" className="h-10 gap-1.5 px-1.5 text-secondary data-[state=active]:px-3">
              <Icon icon={Activity01Icon} size="sm" className="size-4.5" />
              {t("page.tabs.activity")}
            </TabsTrigger>
          </TabsList>
        </div>
      </Tabs>

      {tab === "mine" || tab === "company" ? (
        <AutomationsListContainer
          key={tab}
          scope={tab}
          agents={agents}
          canManage={canManage}
          onOpenNew={openNew}
          companyHasSome={companyCount > 0}
        />
      ) : tab === "templates" ? (
        <TemplatesTab canUse={canManage} />
      ) : (
        <ActivityTab
          // A new chip from the address (a card's "See why") starts the tab afresh. The automation pill does not: keyed
          // by it too, picking an automation would throw away the search and the filters.
          key={chip ?? ""}
          automationId={automationId}
          runId={runId}
          initialChip={isActivityChip(chip) ? chip : "ALL"}
          openLatest={params.get("why") === "1"}
          canManage={canManage}
          onAutomationChange={(id) => setParams({ automation: id, run: null, why: null, chip: null })}
          onRunChange={(id) => setParams({ run: id, why: null })}
        />
      )}

      {canManage ? <NewAutomationDialog open={newOpen} atTemplates={atTemplates} onOpenChange={setNewOpen} /> : null}
    </div>
  );
};
