"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import type { TimeOffBusyTimeDTO } from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { ErrorState } from "@/components/feedback/ErrorState";
import { SettingsPage } from "@/components/modules/settings/shared/SettingsSheet";
import { useTimeOffBusyTimes } from "@/components/modules/settings/modules/time/timeOff/timeOffBusyTimes/hooks/useTimeOffBusyTimes";
import { canAccess } from "@/models/access";
import { BusyTimeDialog } from "../BusyTimeDialog";
import { emptyBusyTime, type BusyTimeKind } from "../BusyTimeDialog/busyTimeForm";
import { BusyTimesFirstVisit } from "../BusyTimesFirstVisit";
import { BusyTimesList, BusyTimesListSkeleton } from "../BusyTimesList";
import { TimeOffSwitch } from "../TimeOffSwitch";

/** Settings › Time off › Busy times. */
export const BusyTimesPage: FC = () => {
  const t = useTranslations("timeOff.busyTimes");
  const { access } = useAccess();
  const times = useTimeOffBusyTimes();
  const [adding, setAdding] = useState<BusyTimeKind | null>(null);
  const [opened, setOpened] = useState<TimeOffBusyTimeDTO | null>(null);
  const canChange = canAccess({ access, resource: "PEOPLE.TIME_OFF_POLICIES", action: "MANAGE" });

  if (times.isError && !times.data) {
    return (
      <SettingsPage title={t("title")}>
        <ErrorState error={times.error} title={t("errorTitle")} message={t("errorText")} onRetry={() => void times.refetch()} />
      </SettingsPage>
    );
  }
  const list = times.data;
  return (
    <SettingsPage
      title={t("title")}
      tabs={<TimeOffSwitch current="busy" />}
      action={canChange && <Button type="button" glyph="add" onClick={() => setAdding("NOBODY")}>{t("add")}</Button>}
    >
      {!list ? (
        <BusyTimesListSkeleton />
      ) : list.length === 0 && canChange ? (
        <BusyTimesFirstVisit onPick={setAdding} />
      ) : (
        <BusyTimesList times={list} onOpen={canChange ? setOpened : undefined} />
      )}
      {adding && <BusyTimeDialog initial={emptyBusyTime(adding)} onClose={() => setAdding(null)} />}
      {opened && <BusyTimeDialog busyTime={opened} onClose={() => setOpened(null)} />}
    </SettingsPage>
  );
};
