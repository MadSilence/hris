"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import PageTitle from "@/components/layout/PageTitle";
import { useCanAccess } from "@/components/auth/useAccess";
import { StartProcessModal } from "@/components/modules/lifecycle/start";
import { useComingBack } from "@/components/modules/archive";
import { useLifecycleProcesses, useLifecycleTemplates } from "@/components/modules/lifecycle/hooks";
import { OngoingTab } from "./OngoingTab";
import { TemplatesTab } from "./TemplatesTab";
import { AddTemplateWindow } from "./AddTemplateWindow";

type Tab = "ongoing" | "templates";

const TRACK_TAB = "group h-8 gap-1.5 px-3.5 text-secondary";
const TRACK_COUNT = "font-normal text-tertiary tabular-nums group-data-[state=active]:text-current";

/**
 * Sidebar › Lifecycle: Ongoing and Templates, the tab in the address (`?tab=templates`). Somebody who may neither start
 * a process nor read templates — a line manager seeing their reports' processes — gets the read-only view: no tabs, no
 * actions, the team's processes under a subtitle.
 */
export const LifecyclePage: React.FC = () => {
  const t = useTranslations("lifecycle");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const canStart = useCanAccess("PEOPLE.LIFECYCLE_PROCESSES", "EDIT");
  const canSeeProcesses = useCanAccess("PEOPLE.LIFECYCLE_PROCESSES", "VIEW");
  const canSeeTemplates = useCanAccess("PEOPLE.LIFECYCLE_TEMPLATES", "VIEW");
  const canAddTemplate = useCanAccess("PEOPLE.LIFECYCLE_TEMPLATES", "EDIT");
  const managerView = !canStart && !canSeeTemplates;

  const tab: Tab = canSeeTemplates && (!canSeeProcesses || params.get("tab") === "templates") ? "templates" : "ongoing";
  const ongoing = useLifecycleProcesses(false, null, canSeeProcesses);
  const finished = useLifecycleProcesses(true, null, canSeeProcesses);
  const templates = useLifecycleTemplates(null, canSeeTemplates);
  const [starting, setStarting] = React.useState(false);
  const [adding, setAdding] = React.useState(false);

  const ongoingCount = ongoing.data?.length;
  const back = useComingBack("PROCESS_TEMPLATE_UNARCHIVE");
  const templateCount = templates.data?.filter((tpl) => !tpl.archivedAt || back.has(tpl.id)).length;

  const setTab = (next: string) => {
    const query = new URLSearchParams(params.toString());
    if (next === "templates") query.set("tab", "templates");
    else query.delete("tab");
    query.delete("view");
    const qs = query.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div className="flex w-full flex-col gap-5">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <PageTitle>{t("pages.processesTitle")}</PageTitle>
          {managerView ? <p className="text-body text-secondary">{t("lifecyclePage.managerSubtitle")}</p> : null}
        </div>
        {tab === "ongoing" && canStart ? (
          <Button glyph="add" type="button" onClick={() => setStarting(true)}>{t("lifecyclePage.startProcess")}</Button>
        ) : tab === "templates" && canAddTemplate ? (
          <Button glyph="add" type="button" onClick={() => setAdding(true)}>{t("templates.addTemplate")}</Button>
        ) : null}
      </header>

      {canSeeTemplates && canSeeProcesses ? (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList aria-label={t("lifecyclePage.tabsLabel")} className="gap-0.5">
            <TabsTrigger value="ongoing" className={TRACK_TAB}>
              {t("lifecyclePage.ongoing")}
              {ongoingCount !== undefined ? <span className={TRACK_COUNT}>{ongoingCount}</span> : null}
            </TabsTrigger>
            <TabsTrigger value="templates" className={TRACK_TAB}>
              {t("lifecyclePage.templates")}
              {templateCount !== undefined ? <span className={TRACK_COUNT}>{templateCount}</span> : null}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      ) : null}

      {tab === "templates" ? (
        <TemplatesTab templates={templates} />
      ) : (
        <OngoingTab ongoing={ongoing} finished={finished} readOnly={managerView} />
      )}

      {canStart ? <StartProcessModal open={starting} onCloseAction={() => setStarting(false)} /> : null}
      {canAddTemplate ? <AddTemplateWindow open={adding} onOpenChange={setAdding} /> : null}
    </div>
  );
};
