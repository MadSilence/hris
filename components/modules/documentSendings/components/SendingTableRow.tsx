"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Alert02Icon, SignatureIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import type { DocumentSendingDTO } from "@/api/modules/documentSendings/dto";
import { Icon } from "@/components/desact/icon";
import { TableCell, TableRow } from "@/components/desact/table";
import { DocumentName, FileTypeTile } from "@/components/modules/documents/components/DocumentPieces";
import { isRowClick } from "@/components/ui/rowOpens";
import { stickyColumn } from "@/components/ui/DataTable";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { PersonName } from "@/components/ui/PersonName";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { leftOutHref, sendingHref } from "../lib/sendingLinks";
import { useSentTo } from "../lib/useSentTo";

const BAR = 72;

const Progress: React.FC<{ sending: DocumentSendingDTO }> = ({ sending }) => {
  const t = useTranslations("documentSendings.row");
  const share = sending.total > 0 ? sending.done / sending.total : 0;
  return (
    <span className="flex items-center gap-2">
      <span
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={sending.total}
        aria-valuenow={sending.done}
        aria-label={t("progress", { done: sending.done, total: sending.total })}
        className="h-1 w-[72px] shrink-0 overflow-hidden rounded-pill bg-mist"
      >
        <svg width={BAR} height="4" aria-hidden className="block">
          <rect width={BAR * share} height="4" rx="2" className="fill-accent" />
        </svg>
      </span>
      <span className="text-label font-normal text-secondary">{t("sending")}</span>
    </span>
  );
};

/** One sending among what is out for signature, however many people it went to. `due` is the table's own date cell. */
export const SendingTableRow: React.FC<{ sending: DocumentSendingDTO; due: React.ReactNode }> = ({ sending, due }) => {
  const t = useTranslations("documentSendings.row");
  const router = useRouter();
  const sentTo = useSentTo();
  const onItsWay = sending.status === "SENDING";
  return (
    <TableRow data-row={sending.id} className="group/row h-14 cursor-pointer" onClick={(ev) => isRowClick(ev) && router.push(sendingHref(sending.id))}>
      <TableCell {...stickyColumn("name")}>
        <span className="flex min-w-0 items-center gap-3">
          <FileTypeTile mimeType="application/pdf" name={sending.title} />
          <Link href={sendingHref(sending.id)} className="min-w-0 rounded-control outline-none focus-visible:shadow-focus">
            <DocumentName name={sending.title} />
          </Link>
          {!onItsWay && sending.skipped > 0 && (
            <>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-status-pending-bg px-2 py-[3px] text-hint font-medium text-status-pending-text">
                <Icon icon={Alert02Icon} size="sm" className="size-3.5 text-status-pending-icon" />
                {t("leftOut", { count: sending.skipped })}
              </span>
              <Link href={leftOutHref(sending.id)} className="shrink-0 rounded-control text-label font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus">
                {t("seeWho")}
              </Link>
            </>
          )}
        </span>
      </TableCell>
      <TableCell>
        <span className="flex min-w-0 items-center gap-2">
          {sending.person ? (
            <PersonAvatar name={sending.person.name} avatarUrl={sending.person.avatarUrl} size={22} />
          ) : (
            <span className="grid size-[22px] flex-none place-items-center rounded-pill bg-mist text-secondary">
              <Icon icon={UserGroupIcon} size="sm" className="size-3.5" />
            </span>
          )}
          <PersonName id={sending.person?.id} name={sentTo(sending)} className="truncate text-body leading-[18px] text-primary" />
        </span>
      </TableCell>
      <TableCell>
        {onItsWay || sending.waiting === 0 ? (
          <span className="text-tertiary">—</span>
        ) : (
          <span className="flex flex-col">
            <span className="text-body leading-[18px] text-primary">{t("people", { count: sending.waiting })}</span>
            <span className="text-hint text-tertiary">{t("notSignedYet", { count: sending.waiting })}</span>
          </span>
        )}
      </TableCell>
      <TableCell>{due}</TableCell>
      <TableCell>
        {onItsWay ? (
          <Progress sending={sending} />
        ) : sending.reached === 0 ? (
          <span className="text-tertiary">—</span>
        ) : (
          <StatusBadge size="sm" status="in-progress" icon={SignatureIcon} label={t("signed", { signed: sending.signed, all: sending.reached })} />
        )}
      </TableCell>
    </TableRow>
  );
};
