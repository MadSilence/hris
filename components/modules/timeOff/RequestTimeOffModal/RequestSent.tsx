"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { HourglassIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

const Step: React.FC<{ mark: React.ReactNode; title: string; line: string; later?: boolean; last?: boolean }> = ({ mark, title, line, later, last }) => (
  <li className={cn("relative flex gap-3.5", !last && "pb-4")}>
    {!last && <span aria-hidden className="absolute top-8 bottom-1 left-[13px] w-0.5 bg-divider" />}
    {mark}
    <span className="flex min-w-0 flex-col gap-0.5 pt-0.5">
      <span className={cn("text-body font-semibold break-words", later ? "text-secondary" : "text-primary")}>{title}</span>
      <span className="text-label font-normal text-tertiary">{line}</span>
    </span>
  </li>
);

/** What happens to the reader's own request from here. Never how long an answer usually takes. */
export const RequestSent: React.FC<{ dates: string; approver: string; onClose: () => void }> = ({ dates, approver, onClose }) => {
  const t = useTranslations("leave");
  const round = "flex size-7 shrink-0 items-center justify-center rounded-pill";
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent frame="simple" aria-describedby={undefined} className="px-8 pt-7 pb-6 sm:max-w-[460px]">
        <DialogTitle className="pr-8">{t("request.onItsWay.title")}</DialogTitle>
        <ol className="mt-6">
          <Step
            mark={<span className={cn(round, "bg-status-approved-bg text-status-approved-icon")}><Icon icon={Tick02Icon} size="sm" /></span>}
            title={t("request.onItsWay.sent")}
            line={dates}
          />
          <Step
            mark={<span className={cn(round, "bg-status-pending-bg text-status-pending-text")}><Icon icon={HourglassIcon} size="sm" /></span>}
            title={t("request.onItsWay.decides", { name: approver })}
            line={t("request.onItsWay.message")}
          />
          <Step
            last
            later
            mark={<span className={cn(round, "border border-field")} />}
            title={t("request.onItsWay.inCalendar")}
            line={t("request.onItsWay.teamSees")}
          />
        </ol>
        <div className="mt-5 flex justify-end">
          <Button type="button" onClick={onClose}>{t("request.onItsWay.gotIt")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
