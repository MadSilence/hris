"use client";

import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, Cancel01Icon, CloudUploadIcon, FileImportIcon, HourglassIcon, Upload01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { Icon } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { FieldError } from "@/components/desact/field-error";
import { FormError } from "@/components/feedback/FormError";
import { DatePicker } from "@/components/ui/DatePicker";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { ActionStatus } from "@/components/models/ActionStatus";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { Task } from "@/models/lifecycle";
import { uploadForRequestAction } from "../actions";
import { FileTypeTile } from "./DocumentPieces";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { useDocumentCategories } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/useDocumentCategories";
import { isDocumentTooBig, MAX_DOCUMENT_MB } from "@/components/modules/organization/modules/profile/modules/personalDocuments/components/modals/UploadDocumentForm";
import { MiddleTruncate } from "@/components/ui/MiddleTruncate";

/** A request for a document: an open DOCUMENT task outside any process. */
export const isDocumentRequest = (task: Task) => task.kind === "DOCUMENT" && task.processId === null && task.status === "OPEN";

/**
 * The requests on top of a Documents tab: one box per request, with who asked, the due date, the note and Upload.
 * Shown to whoever is asked to upload, on the tab of the person it is about. Uploading asks no folder and no
 * category: they are the request's.
 */
export function RequestBoxes({
  tasks,
  onUploadedAction,
  openTaskId,
  onOpenedAction,
}: {
  tasks: Task[];
  onUploadedAction: () => void;
  /** A request to open at once — the Home card's Upload lands here with it. */
  openTaskId?: string | null;
  onOpenedAction?: () => void;
}) {
  const t = useTranslations("signing");
  const shortDates = useShortDates();
  const [uploading, setUploading] = React.useState<Task | null>(null);

  React.useEffect(() => {
    if (!openTaskId) return;
    const task = tasks.find((x) => x.id === openTaskId);
    if (task) {
      setUploading(task);
      onOpenedAction?.();
    }
  }, [openTaskId, tasks, onOpenedAction]);

  if (tasks.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      {tasks.map((task) => (
        <div key={task.id} className="flex items-start gap-4 rounded-card border border-accent-muted bg-accent-subtle px-6 py-5">
          <span className="grid size-10 flex-none place-items-center rounded-control bg-card text-accent-text">
            <Icon icon={FileImportIcon} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-card-title text-primary">{t("section.upload", { what: task.title })}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-hint text-secondary">
              {task.timeOff && (
                <span className="inline-flex items-center gap-1.5">
                  <PolicyMarker color={task.timeOff.policyColor} size="sm" />
                  {t("requests.box.forTimeOff", {
                    policy: task.timeOff.policyName,
                    dates: shortDates.range(task.timeOff.startDate, task.timeOff.endDate, { hideYear: true }),
                  })}
                </span>
              )}
              {task.requestedBy?.name && (
                <span className="inline-flex items-center gap-1.5">
                  <PersonAvatar name={task.requestedBy.name} avatarUrl={task.requestedBy.avatarUrl} size={20} className="size-4" />
                  <PersonName id={task.requestedBy.id}>{t("requests.box.askedBy", { name: task.requestedBy.name })}</PersonName>
                </span>
              )}
              {task.assignee && task.subject.id !== task.assignee.id && task.subject.name && (
                <PersonName id={task.subject.id} name={task.subject.name} />
              )}
              {task.dueDate && (
                <span className="inline-flex items-center gap-1 font-medium text-status-pending-text">
                  <Icon icon={HourglassIcon} size="sm" className="size-3.5 text-status-pending-icon" />
                  {t("requests.box.due", { date: shortDates.date(task.dueDate) })}
                </span>
              )}
            </div>
            {task.description && <p className="mt-2 border-l-2 border-strong pl-2 text-body text-secondary">{task.description}</p>}
          </div>
          <Button type="button" onClick={() => setUploading(task)}>
            <Icon icon={Upload01Icon} size="sm" />
            {t("requests.box.upload")}
          </Button>
        </div>
      ))}
      {uploading && (
        <UploadForRequestDialog
          task={uploading}
          own={uploading.subject.id === uploading.assignee?.id}
          onCloseAction={() => setUploading(null)}
          onDoneAction={(fileName) => {
            setUploading(null);
            // The list shows the new file at once, and says so.
            showSuccess(t("requests.uploadedToast", { name: fileName }));
            onUploadedAction();
          }}
        />
      )}
    </div>
  );
}

/** Upload for a request: the drop zone with the file, and Valid until — required when the request's category needs one. */
function UploadForRequestDialog({
  task,
  own,
  onCloseAction,
  onDoneAction,
}: {
  task: Task;
  own: boolean;
  onCloseAction: () => void;
  onDoneAction: (fileName: string) => void;
}) {
  const t = useTranslations("signing");
  const tOrg = useTranslations("organization");
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [file, setFile] = React.useState<File | null>(null);
  const [date, setDate] = React.useState("");
  const [dragging, setDragging] = React.useState(false);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [dateError, setDateError] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const { data: categories } = useDocumentCategories();
  const category = task.category ? categories?.find((c) => c.id === task.category?.id) : undefined;
  const needsDate = category?.requiresExpiry === true;

  const tooBig = file !== null && isDocumentTooBig(file);
  const pick = (picked: File | null) => {
    setFile(picked);
    setFileError(null);
    setError(null);
  };

  const submit = async () => {
    if (busy || tooBig) return;
    if (!file) {
      setFileError(t("requests.upload.needFile"));
      return;
    }
    if (needsDate && !date) {
      setDateError(tOrg("documents.upload.needsDate", { category: (category?.name ?? "").toLowerCase() }));
      return;
    }
    const form = new FormData();
    form.append("taskId", task.id);
    form.append("file", file);
    if (date) form.append("expiresOn", date);
    setBusy(true);
    setError(null);
    try {
      const r = await uploadForRequestAction(form);
      if (r.status === ActionStatus.SUCCESS) onDoneAction(file.name);
      else setError(r.errorMessage ?? null);
    } catch (e) {
      // A body the server would not take, or a lost connection, rejects the call itself.
      setError(messageForError(e));
    } finally {
      setBusy(false);
    }
  };

  const asker = task.requestedBy?.name?.trim().split(/\s+/)[0] ?? null;

  // Uploading is an act, not a save: leaving with a file picked only offers to discard it.
  const dirty = file !== null || date !== "";
  const discard = useConfirmDiscard({ dirty, busy, onClose: onCloseAction });

  return (
    <>
    <Dialog open onOpenChange={(next) => !next && discard.requestClose()}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{tOrg("documents.upload.title")}</DialogTitle>
          <DialogDescription>
            {own ? tOrg("documents.upload.toOwn") : tOrg("documents.upload.toPerson", { name: task.subject.name ?? "" })}
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <p className="flex items-center gap-2 rounded-popover bg-accent-subtle px-3 py-2.5 text-body font-medium text-accent-text">
            <Icon icon={FileImportIcon} size="sm" />
            {asker ? t("requests.upload.forRequest", { name: asker, what: task.title }) : t("section.upload", { what: task.title })}
          </p>
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_260px]">
            <div className="flex min-w-0 flex-col gap-2">
              <div
                role="button"
                tabIndex={0}
                aria-label={tOrg("documents.upload.files")}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) pick(dropped);
                }}
                className={cn(
                  "flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-1 rounded-card border border-dashed p-6 text-center",
                  dragging ? "border-accent bg-accent-subtle" : fileError ? "border-status-declined-border" : "border-field hover:bg-subtle",
                )}
              >
                <input
                  ref={inputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    pick(e.target.files?.[0] ?? null);
                    e.currentTarget.value = "";
                  }}
                />
                <span className="mb-2 grid size-10 place-items-center rounded-pill bg-mist text-secondary">
                  <Icon icon={CloudUploadIcon} />
                </span>
                <p className="text-body font-medium text-primary">{tOrg("documents.upload.dropHere")}</p>
                <p className="text-hint text-tertiary">
                  {tOrg.rich("documents.upload.orChooseUpTo", {
                    maxMb: MAX_DOCUMENT_MB,
                    link: (words) => <span className="font-medium">{words}</span>,
                  })}
                </p>
              </div>
              {file && (
                <div className="flex items-center gap-3 rounded-control border border-divider px-3 py-2">
                  <FileTypeTile mimeType={file.type} name={file.name} />
                  <MiddleTruncate text={file.name} className="flex-1 text-body text-primary" />
                  {tooBig && (
                    <span role="alert" className="flex shrink-0 items-center gap-1 text-hint text-status-declined-text">
                      <Icon icon={Alert02Icon} size="sm" className="size-3.5" />
                      {tOrg("documents.upload.tooBig", { maxMb: MAX_DOCUMENT_MB })}
                    </span>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={tOrg("documents.upload.removeFile", { name: file.name })}
                    onClick={() => pick(null)}
                  >
                    <Icon icon={Cancel01Icon} size="sm" />
                  </Button>
                </div>
              )}
              <FieldError>{fileError}</FieldError>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="request-date">
                {t("requests.upload.validUntil")}{!needsDate && <OptionalMark />}
              </Label>
              <DatePicker
                id="request-date"
                value={date}
                onChange={(v) => {
                  setDate(v);
                  setDateError(null);
                }}
              />
              <FieldError>{dateError}</FieldError>
            </div>
          </div>
          <FormError message={error} />
          <DialogFooter>
            <DialogCancel onClick={discard.requestClose}>
              {t("requests.cancel")}
            </DialogCancel>
            <Button type="submit" loading={busy}>
              <Icon icon={Upload01Icon} size="sm" />
              {t("requests.upload.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
}
