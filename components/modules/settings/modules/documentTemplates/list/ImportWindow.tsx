"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload04Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { ApiError } from "@/components/clients/exceptions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { cn } from "@/lib/cn";
import { errorCodes } from "@/lib/errors/codes";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import type { TemplateImport } from "@/models/documentTemplates";
import { importGoogleDocumentAction } from "../actions";
import { documentTemplateKeys } from "../hooks";
import { importedName } from "../shared";

const MAX_BYTES = 20 * 1024 * 1024;

/** A document from Google Docs or files: the window closes at once and the reading goes on in the list. */
export const ImportWindow: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const t = useTranslations("documentTemplates.import");
  const { internalApiClient } = useAppDataContext();
  const queryClient = useQueryClient();
  const linkId = React.useId();
  const input = React.useRef<HTMLInputElement>(null);
  const [link, setLink] = React.useState("");
  const [linkError, setLinkError] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [over, setOver] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const reread = () => queryClient.invalidateQueries({ queryKey: documentTemplateKeys.imports });

  const fromGoogle = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!link.trim()) return setLinkError(t("linkEmpty"));
    setBusy(true);
    setLinkError(null);
    // Google is asked before the window closes: a closed document is said under the link.
    const result = await importGoogleDocumentAction(link.trim()).catch((error: unknown) => {
      showError(error);
      return null;
    });
    setBusy(false);
    if (!result) return;
    if (result.status !== ActionStatus.SUCCESS || !result.data) {
      return setLinkError(result.code === errorCodes.document.GOOGLE_DOC_CLOSED ? t("linkClosed") : (result.errorMessage ?? messageForError(result)));
    }
    void reread();
    toast(t("importing", { name: importedName(result.data.fileName) }));
    onClose();
  };

  const take = async (files: File[]) => {
    if (files.length === 0) return;
    const wrong = files.find((file) => !file.name.toLowerCase().endsWith(".docx") || file.size === 0);
    if (wrong) return setFileError(t("wrongFile", { file: wrong.name }));
    const big = files.find((file) => file.size > MAX_BYTES);
    if (big) return setFileError(t("tooBig", { file: big.name }));
    onClose();
    toast(files.length === 1 ? t("importing", { name: importedName(files[0].name) }) : t("importingMany", { count: files.length }));
    // One request a file: together they may be more than one request takes.
    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      try {
        await internalApiClient.upload<TemplateImport>("/documents/templates/imports", form);
        void reread();
      } catch (error) {
        // Among several files, which one it was matters more than the reason.
        if (error instanceof ApiError && error.code === errorCodes.document.DOCUMENT_TEMPLATE_FILE_INVALID) toast.error(t("wrongFile", { file: file.name }));
        else showError(error);
      }
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent frame="simple" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={(event) => void fromGoogle(event)} className="mt-5 flex flex-col gap-2">
          <Label htmlFor={linkId}>{t("link")}<RequiredMark /></Label>
          <div className="flex gap-2">
            <Input
              id={linkId}
              value={link}
              placeholder={t("linkPlaceholder")}
              aria-invalid={linkError ? true : undefined}
              aria-describedby={linkError ? `${linkId}-error` : undefined}
              onChange={(event) => {
                setLink(event.currentTarget.value);
                setLinkError(null);
              }}
            />
            <Button type="submit" loading={busy}>
              {t("import")}
            </Button>
          </div>
          {linkError && (
            <p id={`${linkId}-error`} role="alert" className="text-label font-normal text-status-declined-text">
              {linkError}
            </p>
          )}
        </form>
        <div className="my-5 flex items-center gap-3 text-label font-normal text-tertiary">
          <span aria-hidden className="h-px flex-1 bg-divider" />
          {t("or")}
          <span aria-hidden className="h-px flex-1 bg-divider" />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setOver(false);
            void take(Array.from(event.dataTransfer.files));
          }}
          className={cn(
            "flex h-[168px] w-full flex-col items-center justify-center rounded-card border border-dashed outline-none focus-visible:shadow-focus",
            over ? "border-accent bg-accent-subtle" : "bg-canvas",
            !over && (fileError ? "border-status-declined-fill" : "border-strong"),
          )}
        >
          <span className="mb-3 flex size-11 items-center justify-center rounded-pill bg-card text-accent-text shadow-raised">
            <Icon icon={Upload04Icon} size="md" />
          </span>
          <span className="text-body font-medium text-primary">{t("drop")}</span>
          <span className="mt-1 text-label font-normal text-tertiary">{t("choose")}</span>
        </button>
        <input
          ref={input}
          type="file"
          multiple
          accept=".docx"
          aria-label={t("files")}
          className="hidden"
          onChange={(event) => {
            const files = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = "";
            void take(files);
          }}
        />
        {fileError && (
          <p role="alert" className="mt-2 text-label font-normal text-status-declined-text">
            {fileError}
          </p>
        )}
        <DialogFooter className="mt-6">
          <DialogCancel />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
