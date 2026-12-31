"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SparklesIcon } from "@hugeicons/core-free-icons";
import type { PeopleImportDTO } from "@/api/modules/peopleImport/dto";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { FormError } from "@/components/feedback/FormError";
import { messageForError } from "@/lib/errors/errorMessages";
import { useDisplayLanguage } from "@/lib/date";
import { useApplyPeopleImports, useUpdatePeopleImport } from "../hooks";
import { inFoundOrder, openPolicies } from "./importKinds";
import { bold, FoundRow, ImportSheet } from "./parts";

/** What the files hold, what in them needs a fix, and the button that brings it all in. */
export const FoundView: React.FC<{
  files: PeopleImportDTO[];
  checking: boolean;
  onLook: (file: PeopleImportDTO) => void;
  onFix: (file: PeopleImportDTO) => void;
  onPolicies: () => void;
  onStartOver: () => void;
}> = ({ files, checking, onLook, onFix, onPolicies, onStartOver }) => {
  const t = useTranslations("peopleImport");
  const language = useDisplayLanguage();
  const apply = useApplyPeopleImports();
  const shown = inFoundOrder(files);
  const undecided = shown.filter((file) => openPolicies(file).length > 0);
  // The rows of a balance with no policy are refused until one is chosen: that is one question, not a row each.
  const wrong = shown.filter((file) => file.errorRowCount > 0 && !undecided.includes(file));
  const people = shown.find((file) => file.kind === "PEOPLE_CREATE");
  const balances = shown.find((file) => file.kind === "LEAVE_BALANCES");
  const names = new Intl.ListFormat(language, { type: "conjunction" }).format(files.map((file) => file.fileName));

  const bringIn = () => {
    if (undecided.length > 0) onPolicies();
    else if (wrong.length > 0) onFix(wrong[0]);
    else apply.mutate(files);
  };

  return (
    <ImportSheet
      icon={SparklesIcon}
      title={t("found.title")}
      hint={t("found.from", { files: names })}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onStartOver}>{t("found.startOver")}</Button>
          <Button type="button" loading={apply.isPending || checking} onClick={bringIn}>{t("found.bringIn")}</Button>
        </>
      }
    >
      <ul className="-mt-3">
        {shown.map((file) => (
          <FoundRow
            key={file.id}
            action={
              <Button type="button" variant="link" aria-label={t("found.lookAt", { what: file.fileName })} onClick={() => onLook(file)}>
                {t("found.look")}
              </Button>
            }
          >
            <WhatIsIn file={file} />
          </FoundRow>
        ))}
        {undecided.length > 0 && (
          <FoundRow wrong action={<Button type="button" variant="link" onClick={onPolicies}>{t("found.fix")}</Button>}>
            {t.rich("found.needPolicy", { count: undecided.reduce((sum, file) => sum + openPolicies(file).length, 0), b: bold })}
          </FoundRow>
        )}
        {wrong.map((file) => (
          <FoundRow
            key={file.id}
            wrong
            action={
              <Button type="button" variant="link" aria-label={t("found.fixIn", { fileName: file.fileName })} onClick={() => onFix(file)}>
                {t("found.fix")}
              </Button>
            }
          >
            {t.rich(file.kind === "PEOPLE_CREATE" ? "found.fixPeople" : "found.fixRows", { count: file.errorRowCount, b: bold })}
          </FoundRow>
        ))}
      </ul>
      {checking && <p role="status" className="text-hint text-tertiary">{t("found.checking")}</p>}
      {people && <AboutPeople file={people} />}
      {balances && (
        <p className="text-hint text-tertiary">
          {(balances.summary.unchanged ?? 0) > 0 && `${t("found.unchanged", { count: balances.summary.unchanged ?? 0 })} `}
          {t("found.balancesTold")}
        </p>
      )}
      <FormError message={apply.error ? messageForError(apply.error) : null} />
    </ImportSheet>
  );
};

/** "58 people", "9 departments and 4 teams": how much of its kind a file brings. */
const WhatIsIn: React.FC<{ file: PeopleImportDTO }> = ({ file }) => {
  const t = useTranslations("peopleImport");
  const count = file.rowCount;
  if (file.kind === "ORG_STRUCTURE") {
    const { departments = 0, teams = 0 } = file.summary;
    if (departments > 0 && teams > 0) return t.rich("found.structure", { departments, teams, b: bold });
    return teams > 0 ? t.rich("found.teams", { count: teams, b: bold }) : t.rich("found.departments", { count: departments, b: bold });
  }
  if (file.kind === "LEAVE_BALANCES") return t.rich("found.balances", { count, b: bold });
  if (file.kind === "PAST_LEAVES") return t.rich("found.pastLeaves", { count, b: bold });
  return t.rich("found.people", { count, b: bold });
};

/** What happens to the people beyond being created, and whether they are invited. */
const AboutPeople: React.FC<{ file: PeopleImportDTO }> = ({ file }) => {
  const t = useTranslations("peopleImport");
  const update = useUpdatePeopleImport();
  const id = React.useId();
  const withEmail = file.rowCount - file.withoutEmailCount;
  return (
    <>
      <p className="text-hint text-tertiary">
        {file.startLaterCount > 0 && `${t("found.startLater", { count: file.startLaterCount })} `}
        {file.withoutEmailCount > 0 && `${t("found.withoutEmail", { count: file.withoutEmailCount })} `}
        {!file.inviteAfter && t("found.nobodyTold")}
      </p>
      {file.canInvite && withEmail > 0 && (
        <div className="flex items-start gap-3">
          <Checkbox
            id={id}
            className="mt-0.5"
            checked={file.inviteAfter}
            aria-describedby={`${id}-about`}
            onCheckedChange={(checked) =>
              !update.isPending &&
              update.mutate({ batchId: file.batchId, id: file.id, body: { version: file.version, inviteAfter: checked === true } })}
          />
          <div>
            <label htmlFor={id} className="text-body font-medium text-primary">{t("found.invite")}</label>
            <p id={`${id}-about`} className="text-hint text-tertiary">{t("found.inviteAbout", { count: withEmail })}</p>
          </div>
        </div>
      )}
      <FormError message={update.error ? messageForError(update.error) : null} />
    </>
  );
};
