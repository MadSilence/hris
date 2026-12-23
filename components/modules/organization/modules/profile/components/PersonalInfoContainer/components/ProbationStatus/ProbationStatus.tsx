"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CalendarAdd01Icon, Cancel01Icon, Clock01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge";

const STATUSES = ["IN_PROGRESS", "EXTENDED", "PASSED", "FAILED"] as const;
type ProbationStatus = (typeof STATUSES)[number];

const LOOKS: Record<ProbationStatus, { tone: StatusTone; icon: IconSvgElement }> = {
  IN_PROGRESS: { tone: "in-progress", icon: Clock01Icon },
  EXTENDED: { tone: "pending", icon: CalendarAdd01Icon },
  PASSED: { tone: "approved", icon: Tick02Icon },
  FAILED: { tone: "declined", icon: Cancel01Icon },
};

export const ProbationPill: React.FC<{ status: ProbationStatus }> = ({ status }) => {
  const t = useTranslations("organization");
  return <StatusBadge status={LOOKS[status].tone} icon={LOOKS[status].icon} label={t(`profile.record.probation.${status}`)}/>;
};

/** Any status but "In progress" is picked for good; that one gives the status back to the end date. */
export const ProbationStatusSelect: React.FC<{
  label: string;
  value: string;
  byHand: boolean;
  onChange: (status: string) => void;
}> = ({ label, value, byHand, onChange }) => {
  const t = useTranslations("organization");
  return (
    <>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label}><SelectValue/></SelectTrigger>
        <SelectContent>
          {STATUSES.map((status) => (
            <SelectItem key={status} value={status} className="h-10"><ProbationPill status={status}/></SelectItem>
          ))}
        </SelectContent>
      </Select>
      {byHand && <p className="mt-1.5 text-hint text-tertiary">{t("profile.record.probation.byHand")}</p>}
    </>
  );
};
