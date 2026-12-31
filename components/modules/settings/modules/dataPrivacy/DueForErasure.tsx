"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { PersonName } from "@/components/ui/PersonName";
import { SettingsCell, SettingsList, SettingsLoadError, SettingsPage, SettingsRow } from "@/components/ui/SettingsSheet";
import { useDateFormatter } from "@/lib/date";
import { hasMessageForCode, messageForCode } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import type { DuePerson, RefusedPerson } from "@/models/leaverRetention";
import { eraseLeaversAction, keepOneMoreYearAction, undoKeepAction } from "./actions/leaverRetentionActions";
import { ErasePreview } from "./ErasePreview";
import { useDueForErasure, useInvalidateLeaverRetention } from "./hooks/useLeaverRetention";

const SETTINGS_HREF = "/settings/people/data-privacy";

/**
 * The leavers whose files are past the company's years. Every row starts ticked. Whoever is kept longer stays below,
 * with the day and a way back. Each person is erased on their own, so one refusal leaves the rest done.
 */
export const DueForErasure: React.FC = () => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const due = useDueForErasure();
  const invalidate = useInvalidateLeaverRetention();

  const people = useMemo(() => due.data?.people ?? [], [due.data]);
  const kept = due.data?.kept ?? [];
  const [query, setQuery] = useState("");
  const [unticked, setUnticked] = useState<Set<string>>(new Set());
  // The people the open dialog asks about: a refetch behind it must not change whom the confirmed erase takes.
  const [confirming, setConfirming] = useState<DuePerson[] | null>(null);
  const [erasing, setErasing] = useState(false);
  const [eraseError, setEraseError] = useState<string | null>(null);
  const [refused, setRefused] = useState<RefusedPerson[]>([]);
  const [keeping, setKeeping] = useState<string | null>(null);
  const [keepError, setKeepError] = useState<string | null>(null);

  // Rows start ticked, so only the unticks are held; one for a row that left the list matches nothing.
  // The search narrows what Erase takes as well: nobody out of sight goes with the ones shown.
  const wanted = query.trim().toLocaleLowerCase();
  const matches = (person: DuePerson) => person.name.toLocaleLowerCase().includes(wanted);
  const shown = people.filter(matches);
  const shownKept = kept.filter(matches);
  const ticked = shown.filter((person) => !unticked.has(person.userId));

  const toggleAll = (on: boolean) =>
    setUnticked((current) => {
      const next = new Set(current);
      shown.forEach((person) => (on ? next.delete(person.userId) : next.add(person.userId)));
      return next;
    });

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
      const result = await eraseLeaversAction(confirming.map((person) => person.userId));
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

  if (due.error && !due.data) return <SettingsLoadError error={due.error} onRetry={() => void due.refetch()} />;

  const nobody = due.data !== undefined && people.length === 0 && kept.length === 0;
  const years = due.data?.years ?? 0;

  const row = (person: DuePerson, tick: React.ReactNode, end: React.ReactNode) => (
    <SettingsRow key={person.userId} row={person.userId} end={end}>
      <SettingsCell>{tick}</SettingsCell>
      <SettingsCell>
        <span className="flex min-w-0 items-center gap-3">
          <PersonAvatar name={person.name} avatarUrl={person.avatarUrl} size={28} />
          <span className="flex min-w-0 flex-col">
            <PersonName id={person.userId} name={person.name} className="truncate text-body font-medium text-primary" />
            {person.jobName && <span className="truncate text-label font-normal text-secondary">{person.jobName}</span>}
          </span>
        </span>
      </SettingsCell>
      <SettingsCell quiet>{formatDate(person.lastDay, { style: "medium" })}</SettingsCell>
    </SettingsRow>
  );

  return (
    <SettingsPage
      title={t("dataPrivacy.due.title")}
      steps={[{ label: t("dataPrivacy.title"), href: SETTINGS_HREF }]}
      under={due.data && !nobody && <p className="text-record">{t("dataPrivacy.due.lead", { years })}</p>}
      action={
        ticked.length > 0 ? (
          <Button
            type="button"
            onClick={() => {
              setEraseError(null);
              setConfirming(ticked);
            }}
          >
            <Icon icon={Delete02Icon} size="sm" />
            {t("dataPrivacy.due.eraseButton", { n: ticked.length })}
          </Button>
        ) : nobody ? (
          <Button asChild variant="secondary">
            <Link href={SETTINGS_HREF}>{t("dataPrivacy.due.openSettings")}</Link>
          </Button>
        ) : undefined
      }
    >
      <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-3">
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
        <SettingsList
          className="max-w-[1000px]"
          find={t("dataPrivacy.due.find")}
          query={query}
          onQuery={setQuery}
          loading={!due.data}
          nothingFound={!nobody && shown.length === 0 && shownKept.length === 0}
          endWidth="220px"
          columns={[
            {
              label: "",
              width: "36px",
              head: shown.length > 0 && (
                <Checkbox
                  checked={ticked.length === shown.length ? true : ticked.length === 0 ? false : "indeterminate"}
                  onCheckedChange={() => toggleAll(ticked.length < shown.length)}
                  aria-label={t("dataPrivacy.due.selectAll")}
                />
              ),
            },
            { label: t("dataPrivacy.due.columns.person"), width: "minmax(0,1fr)" },
            { label: t("dataPrivacy.due.columns.lastDay"), width: "150px" },
          ]}
          empty={
            nobody ? (
              <div className="border-t border-divider">
                <EmptyState
                  inCard
                  scene="all-caught-up"
                  title={t("dataPrivacy.due.emptyTitle")}
                  description={t("dataPrivacy.due.emptyDescription", { years })}
                />
              </div>
            ) : undefined
          }
        >
          {shown.map((person) =>
            row(
              person,
              <Checkbox
                checked={!unticked.has(person.userId)}
                onCheckedChange={(checked) => toggle(person.userId, checked === true)}
                aria-label={person.name}
              />,
              <Button
                type="button"
                variant="secondary"
                loading={keeping === person.userId}
                disabled={keeping !== null}
                onClick={() => void keep(person.userId)}
              >
                {t("dataPrivacy.due.keepOneMoreYear")}
              </Button>,
            ),
          )}
          {shownKept.map((person) =>
            row(
              person,
              null,
              <span className="flex items-center gap-2.5 text-label font-normal text-secondary">
                {person.keptUntil && t("dataPrivacy.due.keptUntil", { date: formatDate(person.keptUntil, { style: "medium" }) })}
                <button
                  type="button"
                  disabled={keeping !== null}
                  aria-label={t("dataPrivacy.due.undoKeep", { name: person.name })}
                  onClick={() => void keep(person.userId, true)}
                  className="cursor-pointer rounded-control text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus"
                >
                  {tCommon("actions.undo")}
                </button>
              </span>,
            ),
          )}
        </SettingsList>
      </div>

      <ConfirmActionModal
        isOpen={confirming !== null}
        frame="wide"
        title={t("dataPrivacy.due.confirmTitle", { n: confirming?.length ?? 0 })}
        description={<ErasePreview people={confirming ?? []} />}
        confirmLabel={t("dataPrivacy.due.eraseButton", { n: confirming?.length ?? 0 })}
        isLoading={erasing}
        errorMessage={eraseError}
        onConfirmAction={erase}
        onCancelAction={() => setConfirming(null)}
      />
    </SettingsPage>
  );
};
