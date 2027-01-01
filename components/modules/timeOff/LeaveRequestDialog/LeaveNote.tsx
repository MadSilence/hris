"use client";

import type { FC } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { File01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import type { TimeOffNoteDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import { useCompanyToday } from "@/components/hooks/useCompanyToday";
import { useShortDates } from "@/lib/date";

type Props = {
  note: TimeOffNoteDTO;
  /** The person whose time off it is. */
  userId: string;
  own: boolean;
  firstName: string;
  policyName: string;
};

/** The doctor's note in the opened request: to upload for the person, its state for everybody else, the file once in. */
export const LeaveNote: FC<Props> = ({ note, userId, own, firstName, policyName }) => {
  const t = useTranslations("leave.full.doctorsNote");
  const dates = useShortDates();
  const today = useCompanyToday();
  const documents = `/organization/people/${userId}/documents`;
  const day = (note.fromDay ?? 0) > 1 ? note.fromDay! : 0;
  const on = (iso: string | null) => (iso ? dates.date(iso, { weekday: true, hideYear: true }) : "");
  const toUpload = own && note.state === "WAITING" && note.taskId !== null;

  const text = {
    AHEAD: t("ahead", { day, soon: (note.askedOn ?? "") <= today ? "yes" : "no", date: on(note.askedOn) }),
    WAITING: toUpload ? t("neededFrom", { day, policy: policyName }) : t("notYet", { name: firstName, date: on(note.askedOn) }),
    UPLOADED: t("uploadedOn", {
      date: note.uploadedAt ? dates.date(note.uploadedAt, { weekday: true, hideYear: true }) : "",
      own: own ? "yes" : "no",
      owner: firstName,
    }),
    WITHDRAWN: t("withdrawn"),
  }[note.state];

  return (
    <div className={cn("mt-3 flex items-center gap-3 rounded-card px-4 py-3", toUpload ? "bg-accent-subtle" : "bg-mist")}>
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-pill bg-card", toUpload ? "text-accent-text" : "text-secondary")}>
        <Icon icon={File01Icon} size="sm" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        {note.state === "UPLOADED" && note.documentId ? (
          <Link href={documents} className="truncate text-body font-medium text-accent-text no-underline hover:underline">
            {note.documentName}
          </Link>
        ) : (
          <span className="text-body font-medium text-primary">{t(toUpload ? "uploadYours" : "title")}</span>
        )}
        <span className="text-label font-normal text-secondary">{text}</span>
      </span>
      {toUpload ? (
        <Button asChild size="sm">
          <Link href={`${documents}?request=${note.taskId}`} className="no-underline">
            <Icon icon={Upload01Icon} size="sm" />
            {t("upload")}
          </Link>
        </Button>
      ) : note.state === "WAITING" ? (
        <StatusBadge status="pending" label={t("waiting")} />
      ) : note.state === "UPLOADED" ? (
        <StatusBadge status="approved" label={t("uploaded")} />
      ) : null}
    </div>
  );
};
