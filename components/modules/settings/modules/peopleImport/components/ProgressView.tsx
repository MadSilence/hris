"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CloudUploadIcon } from "@hugeicons/core-free-icons";
import type { PeopleImportDTO } from "@/api/modules/peopleImport/dto";
import { Progress } from "@/components/desact/progress";
import { isOver } from "./importKinds";
import { ImportSheet } from "./parts";
import { FileCard } from "./ReadingView";

/** The files going in one after another. */
export const ProgressView: React.FC<{ files: PeopleImportDTO[] }> = ({ files }) => {
  const t = useTranslations("peopleImport");
  const total = files.reduce((sum, file) => sum + file.rowCount, 0);
  const done = files.reduce((sum, file) => sum + (isOver(file) ? file.rowCount : Math.min(file.processedCount, file.rowCount)), 0);
  const state = (file: PeopleImportDTO) => {
    if (isOver(file)) return t("progress.done");
    if (file.status === "QUEUED") return t("progress.waiting");
    return t("progress.rows", { done: file.processedCount, total: file.rowCount });
  };
  return (
    <ImportSheet icon={CloudUploadIcon} title={t("progress.title")}>
      <ul className="flex flex-col gap-2">
        {files.map((file) => (
          <FileCard key={file.id} name={file.fileName}>
            <span className={`shrink-0 text-label font-normal ${isOver(file) ? "text-success" : "text-secondary"}`}>{state(file)}</span>
          </FileCard>
        ))}
      </ul>
      <Progress value={total === 0 ? 0 : Math.round((done / total) * 100)} aria-label={t("progress.aria")} />
      <p role="status" className="text-hint text-tertiary">{t("progress.leave")}</p>
    </ImportSheet>
  );
};
