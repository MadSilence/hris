"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { RecordTags } from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/components/SystemField";
import { formatEmploymentType } from "@/models/user/employmentType";
import type { Employment } from "@/models/user/Employment";
import { useEmploymentWords } from "./employmentWords";

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="grid min-h-11 grid-cols-[210px_minmax(0,1fr)] items-center gap-4 text-record">
    <span className="text-secondary">{label}</span>
    <span className="flex min-w-0 flex-wrap items-center gap-1.5 font-medium text-primary [overflow-wrap:anywhere]">
      {children}
    </span>
  </div>
);

/** An earlier employment, read only: the fields as they were. */
export const EarlierWindow: React.FC<{ employment: Employment | null; onCloseAction: () => void }> = ({
  employment,
  onCloseAction,
}) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const words = useEmploymentWords();
  const e = employment;

  return (
    <Dialog open={e !== null} onOpenChange={(open) => !open && onCloseAction()}>
      <DialogContent frame="simple" hideClose className="p-10 sm:max-w-[560px]">
        {e && (
          <>
            <DialogTitle className="[overflow-wrap:anywhere]">{e.jobName ?? t("profile.employment.newTitle")}</DialogTitle>
            <DialogDescription className="mt-2 mb-7">
              {words.line(words.span(e.startedOn, e.endedOn), words.endingLong(e))}
            </DialogDescription>
            <Row label={t("profile.employment.fields.job")}>{e.jobName}</Row>
            <Row label={t("profile.employment.fields.level")}>{e.levelName}</Row>
            <Row label={t("profile.employment.fields.department")}>{e.departmentName}</Row>
            <Row label={t("profile.employment.fields.team")}>
              <RecordTags values={(e.teamNames ?? []).map((name) => ({ id: name, name }))}/>
            </Row>
            <Row label={t("profile.employment.fields.manager")}>
              {e.managerName && <PersonAvatar name={e.managerName} size={22}/>}
              {e.managerName}
            </Row>
            <Row label={t("profile.employment.fields.office")}>{e.officeName}</Row>
            <Row label={t("profile.employment.fields.legalEntity")}>{e.legalEntityName}</Row>
            <Row label={t("profile.employment.fields.employmentType")}>
              {e.employmentType ? formatEmploymentType(tCommon, e.employmentType) : null}
            </Row>
            <div className="mt-9 flex justify-end">
              <Button type="button" variant="secondary" onClick={onCloseAction}>{tCommon("actions.close")}</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
