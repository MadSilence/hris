"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CloudUploadIcon, Download04Icon, Xls02Icon, XlsIcon } from "@hugeicons/core-free-icons";
import type { PeopleImportDTO, PeopleImportKind } from "@/api/modules/peopleImport/dto";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { useIsDemo } from "@/components/modules/demo";
import { triggerExportDownload } from "@/components/ui/ExportDataModal/triggerExportDownload";
import { SettingsSection, SettingsSheet } from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";
import { MAX_FILE_MB } from "../hooks/useImportFiles";
import { IMPORT_KINDS, KIND_ORDER } from "./importKinds";

/** Nothing brought in yet: files to drop, or templates to fill in first. */
export const StartView: React.FC<{
  kinds: PeopleImportKind[];
  /** Somebody's import left half way. */
  unfinished: PeopleImportDTO | null;
  onContinue: (batchId: string) => void;
  onFiles: (files: File[]) => void;
}> = ({ kinds, unfinished, onContinue, onFiles }) => {
  const t = useTranslations("peopleImport");
  const tDemo = useTranslations("demo.limits");
  const isDemo = useIsDemo();
  const offered = KIND_ORDER.filter((kind) => kinds.includes(kind));

  return (
    <div className="flex flex-col gap-5">
      {unfinished && (
        <InlineAlert
          className="mx-auto w-full max-w-[1000px]"
          action={<Button type="button" variant="link" onClick={() => onContinue(unfinished.batchId)}>{t("drop.continueUnfinished")}</Button>}
        >
          {t("drop.unfinished", { fileName: unfinished.fileName })}
        </InlineAlert>
      )}
      {/* The server refuses it too: anybody imported would be deleted with the samples. */}
      {isDemo && <InlineAlert className="mx-auto w-full max-w-[1000px]">{tDemo("import")}</InlineAlert>}
      <SettingsSheet className="max-w-[1000px]">
        <SettingsSection icon={CloudUploadIcon} title={t("drop.title")}>
          {offered.length === 0 ? <p className="text-body text-secondary">{t("drop.noPermission")}</p> : <DropZone onFiles={onFiles} />}
        </SettingsSection>
        {offered.length > 0 && (
          <SettingsSection icon={XlsIcon} title={t("template.title")}>
            <ol className="-mt-3">
              {offered.map((kind, index) => (
                <li key={kind} className="flex items-center gap-3.5 border-b border-divider py-3 last:border-b-0">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-mist text-hint font-semibold text-secondary">{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-record font-medium text-primary">{t(IMPORT_KINDS[kind].titleKey)}</span>
                    <span className="block text-label font-normal text-secondary">{t(IMPORT_KINDS[kind].aboutKey)}</span>
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    aria-label={t("template.buttonFor", { kind: t(IMPORT_KINDS[kind].titleKey) })}
                    onClick={() => void triggerExportDownload("/api/people-imports/template", "xlsx", { kind }).catch(() => undefined)}
                  >
                    <Icon icon={Download04Icon} size="sm" />
                    {t("template.button")}
                  </Button>
                </li>
              ))}
            </ol>
            <p className="text-hint text-tertiary">{t("template.hint")}</p>
          </SettingsSection>
        )}
      </SettingsSheet>
    </div>
  );
};

const DropZone: React.FC<{ onFiles: (files: File[]) => void }> = ({ onFiles }) => {
  const t = useTranslations("peopleImport");
  const input = React.useRef<HTMLInputElement>(null);
  const [over, setOver] = React.useState(false);
  return (
    <>
      <button
        type="button"
       
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          onFiles([...event.dataTransfer.files]);
        }}
        className={cn(
          "flex min-h-[146px] w-full flex-col items-center justify-center gap-2 rounded-card border border-dashed p-[30px] text-center outline-none focus-visible:shadow-focus",
          over ? "border-accent bg-accent-subtle" : "border-strong hover:bg-subtle",
        )}
      >
        <Icon icon={CloudUploadIcon} size="lg" className="size-7 text-accent-text" />
        <span className="text-body text-primary">
          {t.rich("drop.here", {
            b: (words) => <b className="font-semibold">{words}</b>,
            link: (words) => <span className="text-label text-accent-text">{words}</span>,
          })}
        </span>
        <span className="text-label font-normal text-secondary">{t("drop.about")}</span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        data-test="import-files"
        accept=".csv,.xlsx,.zip"
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      <ul className="flex flex-wrap gap-2">
        {([t("drop.fromTool"), t("drop.ownSheets")]).map((words) => (
          <li key={words} className="flex h-[30px] items-center gap-1.5 rounded-pill bg-mist px-3 text-label font-normal text-primary">
            <Icon icon={Xls02Icon} size="sm" className="size-3.5 text-secondary" />
            {words}
          </li>
        ))}
      </ul>
      <p className="text-hint text-tertiary">{t("drop.limits", { maxMb: MAX_FILE_MB })}</p>
    </>
  );
};
