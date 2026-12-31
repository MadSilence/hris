"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Alert02Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import type { PeopleImportDTO } from "@/api/modules/peopleImport/dto";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button } from "@/components/desact/button";
import { FormError } from "@/components/feedback/FormError";
import { triggerExportDownload } from "@/components/ui/ExportDataModal/triggerExportDownload";
import { messageForCode, messageForError } from "@/lib/errors/errorMessages";
import { useInvitePeopleImport, usePeopleImportRows } from "../hooks";
import { inFoundOrder } from "./importKinds";
import { bold, FoundRow, ImportSheet } from "./parts";

/** How many problems are read out here; the rest are in the file to download. */
const REASONS = 5;

/** What came in from each file, what did not and why. */
export const DoneView: React.FC<{ files: PeopleImportDTO[]; onMore: () => void }> = ({ files, onMore }) => {
  const t = useTranslations("peopleImport");
  const invite = useInvitePeopleImport();
  const shown = inFoundOrder(files);
  const problems = shown.filter((file) => file.status !== "COMPLETED");
  const people = shown.find((file) => file.kind === "PEOPLE_CREATE");
  const mayStillInvite = people && people.status !== "FAILED" && people.canInvite && people.createdCount > 0 && people.invitedCount === 0;

  return (
    <ImportSheet
      icon={problems.length > 0 ? Alert02Icon : CheckmarkCircle02Icon}
      title={problems.length > 0 ? t("done.titleWithProblems") : t("done.title")}
    >
      <ul className="-mt-3">
        {shown.filter((file) => file.status !== "FAILED").map((file) => <FoundRow key={file.id}><WhatCameIn file={file} /></FoundRow>)}
        {problems.map((file) => <Problem key={file.id} file={file} />)}
      </ul>
      {people && (people.invitedCount > 0 || (people.inviteAfter && people.failedCount > 0)) && (
        <p className="text-hint text-tertiary">
          {people.invitedCount > 0 ? t("done.invited", { count: people.invitedCount }) : t("done.noInvitations")}
        </p>
      )}
      <FormError message={invite.error ? messageForError(invite.error) : null} />
      <div className="flex flex-wrap items-center gap-2">
        {people && people.createdCount > 0 && (
          <Button asChild><Link href="/organization/people">{t("done.openPeople")}</Link></Button>
        )}
        <Button type="button" variant="secondary" onClick={onMore}>{t("done.more")}</Button>
        {mayStillInvite && (
          <Button type="button" variant="secondary" loading={invite.isPending} onClick={() => invite.mutate({ batchId: people.batchId, id: people.id })}>
            {t("done.invite", { count: people.createdCount })}
          </Button>
        )}
        <PermissionGate resource="SETTINGS.AUDIT_LOG" action="VIEW">
          <Button asChild variant="ghost"><Link href="/settings/admin/logs">{t("done.seeLogs")}</Link></Button>
        </PermissionGate>
      </div>
    </ImportSheet>
  );
};

const WhatCameIn: React.FC<{ file: PeopleImportDTO }> = ({ file }) => {
  const t = useTranslations("peopleImport");
  const count = file.createdCount;
  if (file.kind === "PEOPLE_CREATE") return t.rich("done.peopleIn", { count, b: bold });
  if (file.kind === "PAST_LEAVES") return t.rich("found.pastLeaves", { count, b: bold });
  if (file.kind === "LEAVE_BALANCES") return t.rich("found.balances", { count: count + file.unchangedCount, b: bold });
  const { departments = 0, teams = 0 } = file.summary;
  if (departments > 0 && teams > 0) return t.rich("found.structure", { departments, teams, b: bold });
  return teams > 0 ? t.rich("found.teams", { count: teams, b: bold }) : t.rich("found.departments", { count: departments, b: bold });
};

const Problem: React.FC<{ file: PeopleImportDTO }> = ({ file }) => {
  const t = useTranslations("peopleImport");
  const rows = usePeopleImportRows(file.id, true);
  const reasons = (rows.data ?? []).filter((row) => row.errors.length > 0).slice(0, REASONS);
  const missing = file.createdCount + file.unchangedCount < file.rowCount;
  return (
    <FoundRow
      wrong
      action={missing ? (
        <Button
          type="button"
          variant="link"
          aria-label={t("done.downloadFrom", { fileName: file.fileName })}
          onClick={() =>
            void triggerExportDownload(`/api/people-imports/${file.id}/error-file`, "xlsx", { notImported: "true" }).catch(() => undefined)}
        >
          {t("done.download")}
        </Button>
      ) : undefined}
    >
      <span className="block">
        {file.status === "FAILED" ? t("done.fileStopped", { fileName: file.fileName }) : t.rich("done.failedRows", { count: file.failedCount, b: bold })}
      </span>
      {file.status === "FAILED" && (
        <span className="block text-label font-normal text-secondary">
          {file.errorDetail && `${file.errorDetail} `}
          {file.kind === "PEOPLE_CREATE" ? t("done.stoppedPeople", { count: file.createdCount }) : t("done.whole")}
        </span>
      )}
      {reasons.map((row) => (
        <span key={row.rowNumber} className="block text-label font-normal text-secondary">
          <b className="font-medium">{row.name || t("done.row", { row: row.rowNumber })}</b>{" "}
          {messageForCode(row.errors[0].code, undefined, row.errors[0].params)}
        </span>
      ))}
    </FoundRow>
  );
};
