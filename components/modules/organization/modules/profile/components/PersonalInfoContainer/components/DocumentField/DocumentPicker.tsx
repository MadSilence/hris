"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon, ArrowUp01Icon, Cancel01Icon, File02Icon, Folder01Icon, Search01Icon, Tick02Icon, Upload04Icon,
} from "@hugeicons/core-free-icons";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import { useCanAccess } from "@/components/auth/useAccess";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { UploadDocumentModal } from "@/components/modules/organization/modules/profile/modules/personalDocuments/components/modals/UploadDocumentModal";
import { useDocumentsContent } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useDocumentsContent";
import { folderNamesOf } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/usePersonalDocuments/usePersonalDocuments";
import { useUploadEach } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/document/useUploadEach";
import { useDocumentCategories } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/useDocumentCategories";
import { useOptionalCurrentUserId } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { formatBytes } from "@/lib/formatBytes";
import { parseDocumentValue } from "@/models/attribute/attributeValue";

type Props = {
  /** The file as the server read it, or the bare id once another one is picked. */
  rawValue: unknown;
  onChange: (documentId: string | null) => void;
  owner?: { id: string; name: string };
  label: string;
  clearable?: boolean;
  invalid?: boolean;
};

const ROW =
  "flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left outline-none transition-colors hover:bg-subtle focus-visible:bg-subtle";

const Row: React.FC<{ icon: IconSvgElement; name: string; note: string; picked?: boolean; opens?: boolean; onClick: () => void }> = ({
  icon, name, note, picked = false, opens = false, onClick,
}) => (
  <button type="button" data-row="" aria-pressed={opens ? undefined : picked} onClick={onClick} className={cn(ROW, picked && "bg-accent-subtle hover:bg-accent-subtle")}>
    <Icon icon={icon} className="size-[18px] shrink-0 text-secondary" />
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-body font-medium text-primary">{name}</span>
      <span className="truncate text-hint text-tertiary">{note}</span>
    </span>
    {opens && <Icon icon={ArrowRight01Icon} size="sm" className="shrink-0 text-tertiary" />}
    {picked && <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-accent-text" />}
  </button>
);

/** Picks one of the person's own files: their folders first, then the files in none; typing looks in all of them. */
export const DocumentPicker: React.FC<Props> = ({ rawValue, onChange, owner, label, clearable = true, invalid = false }) => {
  const t = useTranslations("organization");
  const dates = useShortDates();
  const readerId = useOptionalCurrentUserId();
  const userId = owner?.id ?? readerId ?? "";
  const isOwn = userId === readerId;
  const editsDocuments = useCanAccess("PEOPLE.DOCUMENTS", "EDIT");

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [folderId, setFolderId] = React.useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [lastUploaded, setLastUploaded] = React.useState<DocumentDTO | null>(null);
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  const read = parseDocumentValue(rawValue);
  const pickedId = read?.id ?? (typeof rawValue === "string" && rawValue ? rawValue : null);

  const content = useDocumentsContent({ userId: open || uploadOpen || (pickedId && !read) ? userId : "", folderId: null });
  const documents = React.useMemo(() => content.data?.documents ?? [], [content.data?.documents]);
  const folderNames = folderNamesOf(content.data);
  const { data: categories } = useDocumentCategories();

  const pickedName = read?.name
    ?? documents.find((d) => d.id === pickedId)?.name
    ?? (lastUploaded?.id === pickedId ? lastUploaded?.name : null);

  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = (refocus = false) => {
    setOpen(false);
    setQuery("");
    if (refocus) requestAnimationFrame(() => buttonRef.current?.focus());
  };
  const openList = (typed = "") => {
    setQuery(typed);
    // A picked file opens the folder it lies in.
    setFolderId(typed ? null : documents.find((d) => d.id === pickedId)?.folderId ?? null);
    setOpen(true);
  };
  const pick = (id: string) => {
    if (id !== pickedId) onChange(id);
    close(true);
  };

  const uploads = useUploadEach({
    userId,
    onDone: (uploaded) => {
      setUploadOpen(false);
      if (!uploaded[0]) return;
      setLastUploaded(uploaded[0]);
      onChange(uploaded[0].id);
    },
  });

  const word = query.trim().toLowerCase();
  const folders = [...folderNames.entries()]
    .map(([id, name]) => ({ id, name, count: documents.filter((d) => d.folderId === id).length }))
    .filter((folder) => folder.count > 0)
    .sort((a, b) => a.name.localeCompare(b.name));
  const shown = word
    ? documents.filter((d) => d.name.toLowerCase().includes(word))
    : documents.filter((d) => (folderId ? d.folderId === folderId : !d.folderId || !folderNames.has(d.folderId)));
  const showsFolders = !word && !folderId;
  const nothing = shown.length === 0 && !(showsFolders && folders.length > 0);

  const step = (from: HTMLElement | null, by: number) => {
    const rows = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const next = (from ? rows.indexOf(from as HTMLButtonElement) : -1) + by;
    if (next < 0) inputRef.current?.focus();
    else rows[next]?.focus();
  };

  return (
    <>
      <Popover open={open} onOpenChange={(next) => !next && close()}>
        <PopoverAnchor asChild>
          <div ref={anchorRef} className="relative w-full">
            {open ? (
              <div className="flex h-9 w-full items-center gap-2 rounded-control border border-accent bg-card px-3 shadow-focus">
                <Icon icon={Search01Icon} size="sm" className="shrink-0 text-tertiary" />
                <input
                  ref={inputRef}
                  value={query}
                  aria-label={label}
                  placeholder={pickedName ?? t("profile.fields.document.find")}
                  onChange={(e) => setQuery(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (word && shown[0]) pick(shown[0].id);
                    } else if (e.key === "ArrowDown") {
                      e.preventDefault();
                      step(null, 1);
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      e.stopPropagation();
                      close(true);
                    }
                  }}
                  className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
                />
                <Icon icon={ArrowUp01Icon} size="sm" className="shrink-0 text-tertiary" />
              </div>
            ) : (
              <>
                <button
                  ref={buttonRef}
                  type="button"
                  aria-label={pickedName ? `${label}: ${pickedName}` : label}
                  aria-haspopup="dialog"
                  onClick={() => openList()}
                  onKeyDown={(e) => {
                    // A letter typed on the closed field starts the search with it.
                    if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
                      e.preventDefault();
                      openList(e.key);
                    } else if (e.key === "ArrowDown") {
                      e.preventDefault();
                      openList();
                    }
                  }}
                  className={cn(
                    "flex h-9 w-full items-center gap-2 rounded-control border bg-card px-3 text-body outline-none transition-colors hover:bg-subtle focus-visible:shadow-focus",
                    invalid ? "border-danger" : "border-strong",
                  )}
                >
                  {pickedId ? (
                    <>
                      <Icon icon={File02Icon} size="sm" className="shrink-0 text-tertiary" />
                      <span className="min-w-0 flex-1 truncate text-left text-primary">{pickedName}</span>
                    </>
                  ) : (
                    <span className="flex-1 text-left text-tertiary">{t("profile.fields.document.pick")}</span>
                  )}
                  <Icon icon={ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary" />
                </button>
                {pickedId && clearable && (
                  <button
                    type="button"
                    aria-label={t("profile.fields.document.clear")}
                    onClick={() => onChange(null)}
                    className="absolute top-1/2 right-9 -translate-y-1/2 rounded-control p-0.5 text-tertiary outline-none hover:bg-mist hover:text-secondary focus-visible:shadow-focus"
                  >
                    <Icon icon={Cancel01Icon} size="sm" />
                  </button>
                )}
              </>
            )}
          </div>
        </PopoverAnchor>

        <PopoverContent
          align="start"
          aria-label={label}
          className="w-[var(--radix-popover-trigger-width)] p-1.5"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (e.target instanceof Node && anchorRef.current?.contains(e.target)) e.preventDefault();
          }}
        >
          <div
            ref={listRef}
            onKeyDown={(e) => {
              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
              e.preventDefault();
              step(e.target as HTMLElement, e.key === "ArrowDown" ? 1 : -1);
            }}
          >
            {folderId && !word ? (
              <button
                type="button"
                aria-label={t("profile.fields.document.backToFolders")}
                onClick={() => setFolderId(null)}
                className="flex w-full items-center gap-1.5 rounded-control px-2.5 pt-1.5 pb-1 text-left text-label font-medium text-tertiary outline-none hover:text-primary focus-visible:shadow-focus"
              >
                <Icon icon={ArrowLeft01Icon} size="sm" className="size-3.5" />
                <span className="truncate">{folderNames.get(folderId)}</span>
              </button>
            ) : (
              <p className="px-2.5 pt-1.5 pb-1 text-label font-medium text-tertiary">
                {isOwn || !owner?.name ? t("profile.fields.document.own") : t("profile.fields.document.ofPerson", { name: owner.name })}
              </p>
            )}

            <div className="max-h-72 overflow-y-auto">
              {content.isLoading ? (
                <div className="flex justify-center py-6"><NodRing size="md" /></div>
              ) : content.error ? (
                <p className="px-2.5 py-3 text-body text-secondary">{messageForError(content.error)}</p>
              ) : nothing ? (
                <p className="px-2.5 py-3 text-body text-tertiary">{t(word ? "profile.fields.document.noneFound" : "profile.fields.document.none")}</p>
              ) : (
                <>
                  {showsFolders && folders.map((folder) => (
                    <Row
                      key={folder.id}
                      icon={Folder01Icon}
                      name={folder.name}
                      note={t("profile.fields.document.files", { count: folder.count })}
                      opens
                      onClick={() => {
                        setFolderId(folder.id);
                        inputRef.current?.focus();
                      }}
                    />
                  ))}
                  {shown.map((file) => (
                    <Row
                      key={file.id}
                      icon={File02Icon}
                      name={file.name}
                      note={t("profile.fields.document.uploaded", { date: dates.date(file.createdAt), size: formatBytes(file.sizeBytes) })}
                      picked={file.id === pickedId}
                      onClick={() => pick(file.id)}
                    />
                  ))}
                </>
              )}
            </div>

            {(isOwn || editsDocuments) && (
              <>
                <div className="my-1 h-px bg-divider" />
                <button
                  type="button"
                  onClick={() => {
                    close();
                    uploads.reset();
                    setUploadOpen(true);
                  }}
                  className={cn(ROW, "text-body font-medium text-accent-text")}
                >
                  <Icon icon={Upload04Icon} size="sm" className="shrink-0" />
                  {t("profile.fields.document.upload")}
                </button>
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {uploadOpen && (
        <UploadDocumentModal
          isOpen
          isLoading={uploads.uploading}
          statuses={uploads.statuses}
          folders={(content.data?.folders ?? []).filter((f) => f.id !== uploads.newFolder?.id).map((f) => ({ id: f.id, name: f.name }))}
          categories={categories?.filter((c) => c.isActive)}
          personFirstName={isOwn ? null : owner?.name}
          personName={isOwn ? null : owner?.name}
          defaultFolderId={folderId ?? undefined}
          errorMessage={uploads.error}
          onCancelAction={() => {
            uploads.stop();
            setUploadOpen(false);
          }}
          onConfirmAction={(values, current) => void uploads.upload(values, current)}
        />
      )}
    </>
  );
};
