"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, CloudUploadIcon, Xls02Icon } from "@hugeicons/core-free-icons";
import type { PeopleImportKind } from "@/api/modules/peopleImport/dto";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Progress } from "@/components/desact/progress";
import { EmptyState } from "@/components/feedback/EmptyState";
import { MiddleTruncate } from "@/components/ui/MiddleTruncate";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import type { DroppedFile, useImportFiles } from "../hooks/useImportFiles";
import { IMPORT_KINDS } from "./importKinds";
import { ImportSheet } from "./parts";

/** One file on its way: its name, what went wrong with it, and how far it is. */
export const FileCard: React.FC<{ name: string; problem?: string | null; children?: React.ReactNode }> = ({ name, problem, children }) => (
  <li className="flex min-h-[58px] items-center gap-2.5 rounded-tint border border-divider px-3.5 py-2.5">
    <Icon icon={Xls02Icon} size="sm" className="size-[18px] shrink-0 text-accent-text" />
    <span className="min-w-0 flex-1">
      <MiddleTruncate text={name} className="flex text-body text-primary" />
      {problem && (
        <span className="mt-0.5 flex items-start gap-1 text-hint text-danger-text">
          <Icon icon={Alert02Icon} size="sm" className="mt-0.5 size-3 shrink-0" />
          {problem}
        </span>
      )}
    </span>
    {children}
  </li>
);

/** The files being sent and read one by one, and what to do with the ones that did not make it. */
export const ReadingView: React.FC<{ upload: ReturnType<typeof useImportFiles>; kinds: PeopleImportKind[] }> = ({ upload, kinds }) => {
  const t = useTranslations("peopleImport");
  const { files, busy } = upload;
  const settled = files.filter((file) => file.state !== "waiting" && file.state !== "reading").length;
  const read = files.some((file) => file.state === "read");
  const left = files.filter((file) => file.state === "unread" || file.state === "notUploaded").length;

  if (!busy && !read && files.every((file) => file.foreign && !file.unrecognised)) {
    return (
      <SettingsSheet className="max-w-[1000px]">
        <EmptyState
          inCard
          scene="no-results-s"
          title={t("nothing.title")}
          description={t("nothing.about")}
          action={<Button type="button" onClick={upload.clear}>{t("nothing.choose")}</Button>}
        />
      </SettingsSheet>
    );
  }
  return (
    <ImportSheet
      icon={CloudUploadIcon}
      title={t("reading.title")}
      footer={!busy && left > 0 ? (
        <>
          <Button type="button" variant="secondary" onClick={upload.clear}>{t("reading.chooseOther")}</Button>
          {read && <Button type="button" onClick={upload.goOn}>{t("reading.goOn", { count: left })}</Button>}
        </>
      ) : undefined}
    >
      <ul className="flex flex-col gap-2" aria-live="polite">
        {files.map((file) => (
          <FileCard key={file.key} name={file.name} problem={file.state === "notUploaded" ? t("reading.notUploaded") : file.state === "unread" ? file.reason ?? t("reading.unread") : null}>
            <FileState file={file} upload={upload} kinds={kinds} />
          </FileCard>
        ))}
      </ul>
      {busy && <Progress value={Math.round((settled / files.length) * 100)} aria-label={t("reading.title")} />}
    </ImportSheet>
  );
};

const FileState: React.FC<{ file: DroppedFile; upload: ReturnType<typeof useImportFiles>; kinds: PeopleImportKind[] }> = ({ file, upload, kinds }) => {
  const t = useTranslations("peopleImport");
  const tCommon = useTranslations("common");
  const state = "shrink-0 text-label font-normal";
  switch (file.state) {
    case "read":
      return <span className={`${state} text-success`}>{t("reading.read")}</span>;
    case "reading":
      return <span className={`${state} text-secondary`}>{t("reading.reading")}</span>;
    case "waiting":
      return <span className={`${state} text-tertiary`}>{t("reading.waiting")}</span>;
    default:
      return (
        <span className="flex shrink-0 items-center gap-4">
          {file.unrecognised && !upload.busy && (
            <SearchableSelect
              className="w-44"
              aria-label={t("reading.whatIsInAria", { name: file.name })}
              placeholder={t("reading.whatIsIn")}
              options={kinds.map((kind) => ({ value: kind, label: t(IMPORT_KINDS[kind].titleKey) }))}
              value={null}
              clearable={false}
              onChange={(kind) => kind && upload.again(file.key, kind as PeopleImportKind)}
            />
          )}
          {file.state === "notUploaded" && !upload.busy && (
            <Button type="button" variant="link" aria-label={t("reading.againNamed", { name: file.name })} onClick={() => upload.again(file.key, file.kind)}>
              {tCommon("actions.retry")}
            </Button>
          )}
          {!upload.busy && (
            <Button type="button" variant="link" aria-label={t("reading.removeNamed", { name: file.name })} onClick={() => upload.remove(file.key)}>
              {tCommon("actions.remove")}
            </Button>
          )}
        </span>
      );
  }
};
