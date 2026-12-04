"use client";

import { DatePicker } from "@/components/ui/DatePicker";

import { FC, FormEvent, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Alert02Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Upload01Icon,
  Upload04Icon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { DialogFooter } from "@/components/desact/dialog";
import { Label } from "@/components/desact/label";
import { NodRing } from "@/components/desact/nod";
import { FileTypeTile } from "@/components/modules/signing/components/DocumentPieces";
import { cn } from "@/lib/cn";
import { formatBytes } from "../../../utils/formatBytes";
import type { DocumentVisibility } from "@/api/modules/documents/dto";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { FieldError } from "@/components/desact/field-error";

export type FolderOption = {
  id: string;
  name: string;
};

export type CategoryOption = {
  id: string;
  name: string;
  /** A file of this category cannot be filed without a date (documents-expiry X05b). */
  requiresExpiry?: boolean;
};

export type UploadDocumentFormValues = {
  files: File[];
  folderId?: string;
  categoryId?: string;
  visibility: DocumentVisibility;
  /** Valid until (documents-expiry X05), ISO; "" for none. */
  expiresOn?: string;
};

/** Where one file stands in an upload (M3): queued, going, in, or refused with why — a refused one stays listed. */
export type UploadFileStatus = { state: "waiting" | "uploading" | "done" } | { state: "failed"; message: string };

/** A file's key in {@link UploadDocumentFormProps.statuses}: the same file picked twice is one. */
export const uploadFileKey = (file: File) => `${file.name}:${file.size}:${file.lastModified}`;

export interface UploadDocumentFormProps {
  /** Files dropped on the tab or a folder tile before the window opened (T07). */
  initialFiles?: File[];
  /** Each file's progress while the upload runs, by {@link uploadFileKey}. */
  statuses?: Record<string, UploadFileStatus>;
  isLoading?: boolean;
  folders: FolderOption[];
  categories?: CategoryOption[];
  defaultFolderId?: string;
  /** Own space defaults to employee-visible; filing into someone else's defaults to HR-only. */
  defaultVisibility?: DocumentVisibility;
  onCancelAction: () => void;
  onSubmitAction: (values: UploadDocumentFormValues) => void | Promise<void>;
  /** "Hidden from Reza" / "Visible to Reza"; absent on one's own tab. */
  personFirstName?: string | null;
}

const ROOT_FOLDER_ID = "root";
const NO_CATEGORY_ID = "none";
const MAX_FILE_NAME_LENGTH = 56;

/**
 * A long name cut in the middle, the extension kept: "Employment contract…pdf". The cut is the one ellipsis character
 * (NAMING.md), not three dots, which read "deliberately....pdf" before the extension (walk 2026-12-02).
 */
export function shortenFileName(fileName: string) {
  if (fileName.length <= MAX_FILE_NAME_LENGTH) return fileName;

  const lastDotIndex = fileName.lastIndexOf(".");
  const hasExtension = lastDotIndex > 0 && lastDotIndex < fileName.length - 1;

  if (!hasExtension) {
    return `${fileName.slice(0, MAX_FILE_NAME_LENGTH - 1).trimEnd()}…`;
  }

  const extension = fileName.slice(lastDotIndex);
  const baseName = fileName.slice(0, lastDotIndex);
  const availableBaseLength = MAX_FILE_NAME_LENGTH - extension.length - 1;

  return `${baseName.slice(0, availableBaseLength).trimEnd()}…${extension}`;
}

export const UploadDocumentForm: FC<UploadDocumentFormProps> = ({
  initialFiles = [],
  statuses = {},
  isLoading = false,
  folders,
  categories = [],
  defaultFolderId,
  defaultVisibility = "HR_ONLY",
  onCancelAction,
  onSubmitAction,
  personFirstName,
}) => {
  const t = useTranslations("organization");
  const tSigning = useTranslations("signing");
  const tCommon = useTranslations("common");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>(initialFiles);
  const [folderId, setFolderId] = useState(defaultFolderId ?? ROOT_FOLDER_ID);
  const [categoryId, setCategoryId] = useState(NO_CATEGORY_ID);
  const [visibility, setVisibility] = useState<DocumentVisibility>(defaultVisibility);
  const [expiresOn, setExpiresOn] = useState("");
  const [tried, setTried] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);
  const needsDate = categories.find((c) => c.id === categoryId)?.requiresExpiry === true;
  // M3-ManyFiles: past a few files the drop area is one row and the list takes the room.
  const compactZone = files.length > 3;

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;

    // Same file picked twice (drag then browse) should not queue two uploads.
    setFiles((prev) => {
      const seen = new Set(prev.map((f) => `${f.name}:${f.size}:${f.lastModified}`));
      const next = [...prev];

      for (const file of Array.from(incoming)) {
        const key = `${file.name}:${file.size}:${file.lastModified}`;
        if (!seen.has(key)) {
          seen.add(key);
          next.push(file);
        }
      }

      return next;
    });
  };

  const removeFile = (index: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading) return;
    setTried(true);
    if (files.length === 0) return;
    if (needsDate && !expiresOn) {
      const category = categories.find((c) => c.id === categoryId);
      setDateError(t("documents.upload.needsDate", { category: (category?.name ?? "").toLowerCase() }));
      return;
    }

    void onSubmitAction({
      files,
      folderId: folderId === ROOT_FOLDER_ID ? undefined : folderId,
      categoryId: categoryId === NO_CATEGORY_ID ? undefined : categoryId,
      visibility,
      expiresOn: expiresOn || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* M3 (DT14): the files on the left, where they go on the right — a column of 300. */}
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-3">
          {/*
            The drop area (M3): 1 px dashed, the subtle fill, a round upload tile, "Drop files here" / "or choose them" —
            no label and no button; the whole area is the button. With many files it shrinks to one row ("Drop more
            files", M3-ManyFiles) and the list scrolls inside.
          */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              if (!isLoading) inputRef.current?.click();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (!isLoading) inputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (!isLoading) setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (isLoading) return;
              addFiles(e.dataTransfer.files);
            }}
            className={cn(
              "flex rounded-card border border-dashed transition-colors",
              compactZone
                ? "items-center gap-3.5 px-4 py-4 text-left"
                : "min-h-[180px] flex-1 flex-col items-center justify-center gap-2 px-4 py-7 text-center",
              isLoading ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-field-hover",
              isDragging ? "border-accent-ring bg-accent-subtle" : "border-field bg-subtle",
            )}
          >
            <input
              ref={inputRef}
              aria-label={t("documents.upload.files")}
              type="file"
              multiple
              className="hidden"
              disabled={isLoading}
              onChange={(e) => {
                addFiles(e.currentTarget.files);
                e.currentTarget.value = "";
              }}
            />
            <span
              aria-hidden
              className={cn(
                "grid flex-none place-items-center rounded-pill bg-card text-accent-text shadow-raised",
                compactZone ? "size-10" : "size-14",
              )}
            >
              <Icon icon={Upload04Icon} />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-body font-medium text-primary">
                {files.length > 0 ? t("documents.upload.dropMore") : t("documents.upload.dropHere")}
              </span>
              <span className="text-hint text-secondary">{t("documents.upload.orChoose")}</span>
            </span>
          </div>

          {files.length > 0 && (
            <ul className="max-h-[304px] overflow-y-auto rounded-card border border-divider">
              {files.map((file, index) => {
                const status = statuses[uploadFileKey(file)];
                return (
                <li
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="flex items-center gap-3 border-t border-divider px-3 py-2.5 first:border-t-0"
                >
                  {/* The file's type tile, as every Documents list draws it (DT14). */}
                  <FileTypeTile mimeType={file.type} name={file.name} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body font-medium text-primary" title={file.name}>{shortenFileName(file.name)}</span>
                    {status?.state === "failed" && (
                      <span className="text-hint text-status-declined-text">{status.message}</span>
                    )}
                  </span>
                  <span className="shrink-0 text-hint text-tertiary">
                    {status?.state === "uploading" ? t("documents.upload.uploading")
                      : status?.state === "waiting" ? t("documents.upload.waiting")
                      : formatBytes(file.size)}
                  </span>
                  {status?.state === "uploading" && <NodRing size="sm" />}
                  {status?.state === "done" && (
                    <Icon icon={CheckmarkCircle02Icon} size="sm" className="shrink-0 text-status-approved-icon" label={t("documents.upload.done")} />
                  )}
                  {status?.state === "failed" && <Icon icon={Alert02Icon} size="sm" className="shrink-0 text-status-declined-icon" />}
                  {(!status || status.state === "failed") && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0 text-tertiary"
                    aria-label={t("documents.upload.removeFile", { name: file.name })}
                    disabled={isLoading}
                    onClick={() => removeFile(index)}
                  >
                    <Icon icon={Cancel01Icon} size="sm" />
                  </Button>
                  )}
                </li>
                );
              })}
            </ul>
          )}

          <FieldError>{tried && files.length === 0 ? t("documents.upload.chooseAtLeastOne") : null}</FieldError>
        </div>

        {/* M3, X05 (X8): Folder · Category (optional) · Valid until · Who can see. */}
        <div className="flex flex-col gap-5">
        <div className="space-y-2">
          <Label>{t("documents.upload.folder")}</Label>

          <SearchableSelect
            aria-label={t("documents.upload.folder")}
            options={[
              { value: ROOT_FOLDER_ID, label: t("documents.views.LOOSE") },
              ...folders.map((folder) => ({ value: folder.id, label: folder.name })),
            ]}
            value={folderId || null}
            onChange={(v) => setFolderId(v ?? ROOT_FOLDER_ID)}
            placeholder={t("documents.selectFolder")}
            disabled={isLoading}
            clearable={false}
          />
        </div>

        {/* DS15: a company with no categories is not asked for one. */}
        {categories.length > 0 && (
          <div className="space-y-2">
            <Label>
              {t("documents.upload.category")}<OptionalMark />
            </Label>

            <SearchableSelect
              aria-label={t("documents.upload.category")}
              options={[
                { value: NO_CATEGORY_ID, label: t("documents.upload.noCategory") },
                ...categories.map((category) => ({ value: category.id, label: category.name })),
              ]}
              value={categoryId || null}
              onChange={(v) => {
                setCategoryId(v ?? NO_CATEGORY_ID);
                setDateError(null);
              }}
              placeholder={t("documents.upload.selectCategory")}
              disabled={isLoading}
              clearable={false}
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="upload-valid-until">
            {tSigning("expiry.validUntil")}
            {!needsDate && <><OptionalMark /></>}
          </Label>
          <DatePicker
            id="upload-valid-until"
            value={expiresOn}
            onChange={(v) => {
              setExpiresOn(v);
              setDateError(null);
            }}
            disabled={isLoading}
          />
          {/* X05b (X8): a category that needs a date says so under this field, not under the file. */}
          <FieldError>{dateError}</FieldError>
        </div>

        <div className="space-y-2.5">
          <Label id="upload-who-can-see">{t("documents.upload.visibility")}</Label>

          {/*
            Who can see (M3, DT14): two stacked options in a Mist track, each with its eye — Hidden first, and picked by
            default when filing into somebody else's documents; the person's first name when the files are theirs.
          */}
          <div
            role="radiogroup"
            aria-labelledby="upload-who-can-see"
            className="flex flex-col gap-[3px] rounded-control bg-mist p-[3px]"
          >
            {([
              {
                value: "HR_ONLY" as const,
                icon: ViewOffSlashIcon,
                label: personFirstName ? t("documents.table.hiddenFrom", { name: personFirstName }) : t("documents.table.hidden"),
              },
              {
                value: "VISIBLE_TO_EMPLOYEE" as const,
                icon: ViewIcon,
                label: personFirstName ? t("documents.table.visibleTo", { name: personFirstName }) : t("documents.table.visible"),
              },
            ]).map((option) => {
              const on = visibility === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={isLoading}
                  onClick={() => setVisibility(option.value)}
                  className={cn(
                    "flex h-[34px] items-center gap-2 rounded-tag px-3 text-left text-label font-medium transition-colors",
                    on ? "bg-card text-primary shadow-raised" : "text-secondary hover:text-primary",
                  )}
                >
                  <Icon icon={option.icon} size="sm" className="text-tertiary" />
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })}
          </div>
          {personFirstName && visibility === "HR_ONLY" && (
            <p className="text-hint text-tertiary">{t("documents.upload.onlyPeople", { name: personFirstName })}</p>
          )}
        </div>
        </div>
      </div>

      <DialogFooter className="mt-8">
        <Button type="button" variant="secondary" onClick={onCancelAction}>
          {tCommon("actions.cancel")}
        </Button>

        <Button type="submit" loading={isLoading}>
          <Icon icon={Upload01Icon} size="sm" />
          {t("documents.upload.submit", { count: files.length })}
        </Button>
      </DialogFooter>
    </form>
  );
};
