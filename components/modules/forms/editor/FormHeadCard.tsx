"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { Add01Icon, AlertCircleIcon, ImageIcon } from "@hugeicons/core-free-icons";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { FormIconTile, formBand } from "@/components/modules/forms/shared";
import { cn } from "@/lib/cn";
import type { FormFile, FormHeader } from "@/models/forms";
import { CARD } from "./QuestionCard";
import { LookPopover } from "./LookPopover";
import { LIMITS, type Draft } from "./editorModel";

/** A title is one line: Enter does not start another. */
const oneLine = (e: KeyboardEvent<HTMLTextAreaElement>) => {
  if (e.key === "Enter") e.preventDefault();
};

type Look = { colour?: string; icon?: string; header?: FormHeader; headerFileId?: string | null };

/** What the header picture takes: the rule the server applies too. */
export const HEADER_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const HEADER_MAX_BYTES = 10 * 1024 * 1024;
export const headerFileFits = (file: Pick<File, "type" | "size">) =>
  HEADER_TYPES.includes(file.type) && file.size <= HEADER_MAX_BYTES;

type Upload = { state: "idle" } | { state: "uploading"; name: string } | { state: "failed"; file: File | null };

function Band({
  draft,
  readOnly,
  onLook,
  children,
}: {
  draft: Draft;
  readOnly: boolean;
  onLook: (look: Look) => void;
  children: ReactNode;
}) {
  const t = useTranslations("formsEditor");
  const { internalApiClient } = useAppDataContext();
  const input = useRef<HTMLInputElement>(null);
  const [upload, setUpload] = useState<Upload>({ state: "idle" });
  const [over, setOver] = useState(false);

  const send = async (file: File) => {
    // Too big or the wrong kind fails the same way an upload does: the band says so, the reason is in the rule.
    if (!headerFileFits(file)) {
      setUpload({ state: "failed", file: null });
      return;
    }
    const body = new FormData();
    body.append("file", file);
    setUpload({ state: "uploading", name: file.name });
    try {
      const saved = await internalApiClient.upload<FormFile>("/forms/files/header", body);
      setUpload({ state: "idle" });
      onLook({ header: "IMAGE", headerFileId: saved.id });
    } catch {
      setUpload({ state: "failed", file });
    }
  };
  const choose = () => input.current?.click();
  const retry = () => (upload.state === "failed" && upload.file ? void send(upload.file) : choose());

  const picture = draft.header === "IMAGE";
  const shown = picture && draft.headerFileId && upload.state === "idle";
  const waiting = picture && !shown;
  return (
    <div
      className={cn(
        "relative h-30 overflow-hidden rounded-t-card",
        waiting && "border border-dashed",
        waiting && (upload.state === "failed" ? "border-danger" : "border-(--illustration-support)"),
        waiting && over && "border-accent",
      )}
      style={shown ? undefined : { background: formBand(draft.colour) }}
      onDragOver={(e) => {
        if (!picture || readOnly) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        if (!picture || readOnly) return;
        e.preventDefault();
        setOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void send(file);
      }}
    >
      {shown && (
        // A picture the company uploaded, served with the session: the image optimiser cannot fetch it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/api/forms/files/${draft.headerFileId}`} alt="" className="size-full object-cover" />
      )}
      {waiting && (
        <div className="flex size-full items-center justify-center text-label font-normal" role={upload.state === "failed" ? "alert" : undefined}>
          {upload.state === "uploading" ? (
            <span role="status" className="flex items-center gap-2 text-tertiary">
              <NodRing size="sm" label="" />
              {t("head.picture.uploading", { name: upload.name })}
            </span>
          ) : upload.state === "failed" ? (
            <span className="flex items-center gap-2 text-danger">
              <Icon icon={AlertCircleIcon} />
              {t("head.picture.failed")}
              {!readOnly && (
                <button type="button" onClick={retry} className="font-medium outline-none hover:underline focus-visible:shadow-focus">
                  {t("head.picture.retry")}
                </button>
              )}
            </span>
          ) : (
            <span className="flex items-center gap-2 text-tertiary">
              <Icon icon={ImageIcon} />
              {readOnly
                ? t("head.headerPicture")
                : t.rich("head.picture.drop", {
                    choose: (chunks) => (
                      <button type="button" onClick={choose} className="font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus">
                        {chunks}
                      </button>
                    ),
                  })}
            </span>
          )}
        </div>
      )}
      {shown && !readOnly && (
        <button
          type="button"
          aria-label={t("head.changePicture")}
          onClick={choose}
          className="absolute inset-0 outline-none focus-visible:shadow-focus"
        />
      )}
      {picture && !readOnly && (
        <input
          ref={input}
          type="file"
          accept={HEADER_TYPES.join(",")}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = "";
            if (file) void send(file);
          }}
        />
      )}
      {children}
    </div>
  );
}

/** The form's band, icon, title and description, all typed in place; Look sits on the band. */
export function FormHeadCard({
  draft,
  readOnly,
  nameError,
  titleRef,
  onChange,
}: {
  draft: Draft;
  readOnly: boolean;
  nameError: string | null;
  titleRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (patch: Partial<Draft>) => void;
}) {
  const t = useTranslations("formsEditor");
  const [describing, setDescribing] = useState(false);
  const banded = draft.header !== "NONE";
  const look = readOnly ? null : (
    <LookPopover colour={draft.colour} icon={draft.icon} header={draft.header} onChange={(l) => onChange(l)} />
  );

  return (
    <section className={cn(CARD, "flex flex-col border-divider")}>
      {banded ? (
        <Band draft={draft} readOnly={readOnly} onLook={(l) => onChange(l)}>
          {look && <div className="absolute top-3 right-3">{look}</div>}
        </Band>
      ) : (
        look && <div className="flex justify-end px-3 pt-3">{look}</div>
      )}
      <div className={cn("flex flex-col gap-3 px-7 pb-6", banded ? "relative -mt-7" : "pt-2")}>
        <FormIconTile colour={draft.colour} icon={draft.icon} size="lg" className="shadow-card" />
        <div className="flex flex-col gap-1">
          {readOnly ? (
            <h1 className="font-heading text-page-title break-words text-primary">{draft.name}</h1>
          ) : (
            <>
              <textarea
                ref={titleRef}
                rows={1}
                value={draft.name}
                maxLength={LIMITS.name}
                placeholder={t("head.title")}
                aria-label={t("head.title")}
                aria-invalid={nameError ? true : undefined}
                onKeyDown={oneLine}
                onChange={(e) => onChange({ name: e.currentTarget.value.replace(/\n/g, " ") })}
                className="field-sizing-content w-full min-w-0 resize-none bg-transparent font-heading text-page-title text-primary outline-none placeholder:text-tertiary"
              />
              {nameError && <FieldError>{nameError}</FieldError>}
            </>
          )}
          {draft.description !== null || describing ? (
            readOnly ? (
              <p className="text-body break-words whitespace-pre-line text-secondary">{draft.description}</p>
            ) : (
              <textarea
                autoFocus={describing}
                rows={1}
                value={draft.description ?? ""}
                maxLength={LIMITS.description}
                placeholder={t("head.description")}
                aria-label={t("head.description")}
                onChange={(e) => onChange({ description: e.currentTarget.value })}
                onBlur={(e) => {
                  setDescribing(false);
                  if (!e.currentTarget.value.trim()) onChange({ description: null });
                }}
                className="field-sizing-content w-full min-w-0 resize-none bg-transparent text-body text-secondary outline-none placeholder:text-tertiary"
              />
            )
          ) : (
            !readOnly && (
              <button
                type="button"
                onClick={() => setDescribing(true)}
                className="flex items-center gap-1.5 self-start rounded-control text-body text-tertiary outline-none hover:text-secondary focus-visible:shadow-focus"
              >
                <Icon icon={Add01Icon} size="sm" />
                {t("head.addDescription")}
              </button>
            )
          )}
        </div>
      </div>
    </section>
  );
}
