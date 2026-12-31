"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { DeclineChangeDialog, useAnswerProfileChanges, useFieldNames } from "@/components/modules/profileChanges";
import type { ProfileChange } from "@/models/profileChanges";

/** A colleague's change, decided right at the field: the new value, the old one under it, and the two answers. */
export const DecideRow: React.FC<{
  userId: string;
  firstName: string;
  label: string;
  change: ProfileChange;
  /** The new value; the old one where the change empties the field. */
  value: React.ReactNode;
  /** The value in force; nothing where the field is empty. */
  old?: React.ReactNode;
}> = ({ userId, firstName, label, change, value, old }) => {
  const t = useTranslations("profileChanges");
  const { midSentence } = useFieldNames();
  const { busy, approve } = useAnswerProfileChanges();
  const [declining, setDeclining] = React.useState(false);
  const says = change.empties ? "asks.clear" : old ? "asks.change" : "asks.add";
  return (
    <div
      data-record-field={change.field}
      className="-mx-3 my-1 grid grid-cols-[210px_minmax(0,1fr)_auto] items-center gap-4 rounded-tint bg-accent-subtle px-3 py-2.5 text-record @max-[900px]/page:grid-cols-[minmax(0,1fr)_auto]"
    >
      <span className="text-secondary [overflow-wrap:anywhere] @max-[900px]/page:col-span-2">{label}</span>
      <div className="min-w-0 font-medium text-primary [overflow-wrap:anywhere]">
        {value}
        <div className="text-label font-normal text-secondary">
          <p>{t(says, { name: firstName })}</p>
          {!change.empties && old}
        </div>
      </div>
      <span className="flex gap-2">
        <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => setDeclining(true)}>{t("asks.decline")}</Button>
        <Button type="button" variant="approve" size="sm" loading={busy} onClick={() => void approve({ userId, firstName, what: midSentence(label), ids: [change.id] })}>{t("asks.approve")}</Button>
      </span>
      {declining && (
        <DeclineChangeDialog
          userId={userId}
          firstName={firstName}
          what={midSentence(label)}
          value={value}
          ids={[change.id]}
          onClose={() => setDeclining(false)}
        />
      )}
    </div>
  );
};
