"use client";

import { PersonName } from "@/components/ui/PersonName";
import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Skeleton } from "@/components/desact/skeleton";
import { InlineAlert } from "@/components/desact/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import { useDateFormatter } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import { hasMessageForCode, messageForCode } from "@/lib/errors/errorMessages";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { DuePerson, RefusedPerson } from "@/models/leaverRetention";
import { eraseLeaversAction, keepOneMoreYearAction, undoKeepAction } from "./actions/leaverRetentionActions";
import { useDueForErasure, useInvalidateLeaverRetention } from "./hooks/useLeaverRetention";

const SKELETON_ROWS = 3;

/**
 * The leavers whose files are past the company's years. Every row starts ticked; the red button erases the ticked
 * ones and is left out when none is. Whoever is kept longer stays below, with the day and a way back. Each person is erased on their own, so one refusal leaves the rest done.
 */
export const DueForErasure: React.FC = () => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const due = useDueForErasure();
  const invalidate = useInvalidateLeaverRetention();

  const people = useMemo(() => due.data?.people ?? [], [due.data]);
  const kept = due.data?.kept ?? [];
  const [unticked, setUnticked] = useState<Set<string>>(new Set());
  // The people the open dialog asks about: a refetch behind it must not change whom the confirmed erase takes.
  const [confirming, setConfirming] = useState<string[] | null>(null);
  const [erasing, setErasing] = useState(false);
  const [eraseError, setEraseError] = useState<string | null>(null);
  const [refused, setRefused] = useState<RefusedPerson[]>([]);
  const [keeping, setKeeping] = useState<string | null>(null);
  const [keepError, setKeepError] = useState<string | null>(null);

  // Rows start ticked, so only the unticks are held; one for a row that left the list matches nothing.
  const ticked = people.filter((person) => !unticked.has(person.userId));

  const toggle = (userId: string, on: boolean) =>
    setUnticked((current) => {
      const next = new Set(current);
      if (on) next.delete(userId);
      else next.add(userId);
      return next;
    });

  const keep = async (userId: string, undo = false) => {
    setKeeping(userId);
    setKeepError(null);
    try {
      const result = await (undo ? undoKeepAction(userId) : keepOneMoreYearAction(userId));
      if (result.status !== ActionStatus.SUCCESS) {
        setKeepError(result.errorMessage ?? t(undo ? "dataPrivacy.due.undoKeepFailed" : "dataPrivacy.due.keepFailed"));
        return;
      }
      await invalidate();
    } finally {
      setKeeping(null);
    }
  };

  const erase = async () => {
    if (!confirming) return;
    setErasing(true);
    setEraseError(null);
    try {
      const result = await eraseLeaversAction(confirming);
      if (result.status !== ActionStatus.SUCCESS || !result.data) {
        setEraseError(result.errorMessage ?? t("dataPrivacy.due.eraseFailed"));
        return;
      }
      setConfirming(null);
      setRefused(result.data.refused);
      if (result.data.erased > 0) showSuccess(t("dataPrivacy.due.erased", { n: result.data.erased }));
      await invalidate();
    } finally {
      setErasing(false);
    }
  };

  const reasonOf = (person: RefusedPerson) =>
    hasMessageForCode(person.code ?? undefined) ? messageForCode(person.code ?? undefined) : t("dataPrivacy.due.refusedNoReason");

  const who = (person: DuePerson) => (
    <>
      <TableCell>
        <div className="flex items-center gap-3">
          <PersonAvatar name={person.name} avatarUrl={person.avatarUrl} size={32} />
          <div className="min-w-0">
            <PersonName id={person.userId} name={person.name} className="block truncate text-body font-medium text-primary" />
            {person.jobName && <div className="truncate text-hint text-tertiary">{person.jobName}</div>}
          </div>
        </div>
      </TableCell>
      <TableCell className="whitespace-nowrap">{formatDate(person.lastDay, { style: "medium" })}</TableCell>
    </>
  );

  const renderBody = () => {
    if (due.error) return <ErrorState error={due.error} onRetry={() => void due.refetch()} />;
    if (!due.isLoading && people.length === 0 && kept.length === 0) {
      return (
        <EmptyState
          scene="all-caught-up"
          title={t("dataPrivacy.due.emptyTitle")}
          description={t("dataPrivacy.due.emptyDescription")}
        />
      );
    }
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10" />
            <TableHead>{t("dataPrivacy.due.columns.person")}</TableHead>
            <TableHead>{t("dataPrivacy.due.columns.lastDay")}</TableHead>
            <TableHead>{t("dataPrivacy.due.columns.whatGoes")}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {due.isLoading
            ? Array.from({ length: SKELETON_ROWS }, (_, row) => (
              <TableRow key={`skeleton-${row}`}>
                <TableCell><Skeleton className="size-4" /></TableCell>
                <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                <TableCell />
              </TableRow>
            ))
            : people.map((person) => (
              <TableRow key={person.userId}>
                <TableCell>
                  <Checkbox
                    checked={!unticked.has(person.userId)}
                    onCheckedChange={(checked) => toggle(person.userId, checked === true)}
                    aria-label={person.name}
                  />
                </TableCell>
                {who(person)}
                <TableCell className="text-secondary">{t("dataPrivacy.due.whatGoes")}</TableCell>
                <TableCell className="text-right">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    loading={keeping === person.userId}
                    disabled={keeping !== null}
                    onClick={() => void keep(person.userId)}
                  >
                    {t("dataPrivacy.due.keepOneMoreYear")}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          {kept.map((person) => (
            <TableRow key={person.userId}>
              <TableCell />
              {who(person)}
              <TableCell className="text-secondary">
                {person.keptUntil && t("dataPrivacy.due.keptUntil", { date: formatDate(person.keptUntil, { style: "medium" }) })}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  loading={keeping === person.userId}
                  disabled={keeping !== null}
                  aria-label={t("dataPrivacy.due.undoKeep", { name: person.name })}
                  onClick={() => void keep(person.userId, true)}
                >
                  {tCommon("actions.undo")}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <p className="text-body text-secondary">
          {due.data ? t("dataPrivacy.due.lead", { years: due.data.years }) : null}
        </p>
        {ticked.length > 0 && (
          <Button type="button" variant="destructive-confirm" onClick={() => { setEraseError(null); setConfirming(ticked.map((person) => person.userId)); }}>
            {t("dataPrivacy.due.eraseButton", { n: ticked.length })}
          </Button>
        )}
      </div>

      {keepError && <InlineAlert tone="declined">{keepError}</InlineAlert>}
      {refused.length > 0 && (
        <InlineAlert tone="declined">
          <div className="space-y-1">
            <div>{t("dataPrivacy.due.refusedTitle", { n: refused.length })}</div>
            <ul className="list-disc pl-5">
              {refused.map((person) => (
                <li key={person.userId}>{t("dataPrivacy.due.refusedLine", { name: person.name, reason: reasonOf(person) })}</li>
              ))}
            </ul>
          </div>
        </InlineAlert>
      )}

      {renderBody()}

      <ConfirmActionModal
        isOpen={confirming !== null}
        destructive
        title={t("dataPrivacy.due.confirmTitle", { n: confirming?.length ?? 0 })}
        description={t("dataPrivacy.due.confirmDescription")}
        confirmLabel={t("dataPrivacy.due.confirmButton")}
        isLoading={erasing}
        errorMessage={eraseError}
        onConfirmAction={erase}
        onCancelAction={() => setConfirming(null)}
      />
    </div>
  );
};
