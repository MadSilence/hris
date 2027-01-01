"use client";

import { answered } from "@/lib/errors/answered";
import { firstWordOf } from "@/models/user/personName";
import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Alert02Icon, AlertCircleIcon, Search01Icon } from "@hugeicons/core-free-icons";
import type { SignerInput } from "@/api/modules/signing/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { sendForSignatureAction } from "@/components/modules/signing/actions";
import { personHref } from "@/components/ui/PersonName";
import { cn } from "@/lib/cn";
import { useDisplayLocale } from "@/lib/date";
import { showSuccess } from "@/lib/errors/errorToast";
import { listInSentence } from "@/lib/listInSentence";
import type { DocumentTemplate, TemplateField, TemplateReadiness, TypedValues } from "@/models/documentTemplates";
import { generateDocumentAction } from "../actions";
import { useFieldLabel, useTemplateReadiness, useWhoSigns } from "../hooks";
import { DocumentPage } from "./DocumentPage";
import { GuestsWindow } from "./GuestsWindow";
import { canBeTyped } from "./typedValues";

/** What stops the document, the worst first: nobody here can fill a hidden field, and a gone one is the template's. */
type Lack = { kind: "gone" | "hidden" | "notAllowed" | "elsewhere" | "empty"; fields: TemplateField[] };

const lackOf = (ready: TemplateReadiness | undefined, typed: TypedValues): Lack | null => {
  const fields = ready?.fields ?? [];
  const empty = fields.filter((f) => f.state === "EMPTY" && typed[f.key] === undefined);
  const found: Lack[] = [
    { kind: "gone", fields: fields.filter((f) => f.state === "UNKNOWN") },
    { kind: "hidden", fields: fields.filter((f) => f.state === "HIDDEN") },
    { kind: "notAllowed", fields: empty.filter((f) => f.fill === "NOT_ALLOWED") },
    { kind: "elsewhere", fields: empty.filter((f) => !canBeTyped(f) && f.fill !== "NOT_ALLOWED") },
    { kind: "empty", fields: empty.filter(canBeTyped) },
  ];
  return found.find((lack) => lack.fields.length > 0) ?? null;
};

const Line: React.FC<{ tone: "pending" | "declined"; children: React.ReactNode }> = ({ tone, children }) => (
  <div
    role={tone === "declined" ? "alert" : "status"}
    className={cn(
      "flex shrink-0 items-center gap-2.5 rounded-tint px-3.5 py-3 text-body",
      tone === "declined" ? "bg-status-declined-bg text-status-declined-text" : "bg-status-pending-bg text-status-pending-text",
    )}
  >
    <Icon icon={tone === "declined" ? AlertCircleIcon : Alert02Icon} className="size-[18px] shrink-0" />
    {children}
  </div>
);

const PageSkeleton = () => (
  <div aria-hidden className="mx-auto h-[940px] w-[700px] max-w-full rounded-control bg-card px-[76px] py-[52px] shadow-bar">
    <Skeleton className="h-6 w-28" />
    <Skeleton className="mt-7 h-8 w-64" />
    {["w-full", "w-4/5", "w-full", "w-3/5", "w-full", "w-2/3"].map((width, i) => (
      <Skeleton key={i} className={cn("mt-4 h-4", width)} />
    ))}
  </div>
);

/** A template picked on the left, the document it makes for this person on the right; filed or sent in one step. */
export const MakeDocumentWindow: React.FC<{
  person: { id: string; name: string; firstName: string };
  /** The published ones. */
  templates: DocumentTemplate[];
  onMade: () => void;
  onClose: () => void;
}> = ({ person, templates, onMade, onClose }) => {
  const t = useTranslations("documentTemplates.forPerson");
  const tTemplates = useTranslations("documentTemplates");
  const tSigning = useTranslations("signing.send");
  const label = useFieldLabel();
  const whoSigns = useWhoSigns();
  const locale = useDisplayLocale();
  const [search, setSearch] = React.useState("");
  const [picked, setPicked] = React.useState<string | null>(templates[0]?.id ?? null);
  // One value for the person, whichever template asks for it.
  const [typed, setTyped] = React.useState<TypedValues>({});
  const [asking, setAsking] = React.useState<string | null>(null);
  const [askingGuests, setAskingGuests] = React.useState(false);
  const [busy, setBusy] = React.useState<"save" | "send" | null>(null);
  const [failed, setFailed] = React.useState<string | null>(null);
  const readiness = useTemplateReadiness(picked, person.id);
  const ready = readiness.data;

  const words = search.trim().toLocaleLowerCase();
  const shown = templates.filter((x) => x.name.toLocaleLowerCase().includes(words));
  const lack = lackOf(ready, typed);
  // Filled in here or not at all: these leave nothing to press but Close.
  const stuck = lack !== null && lack.kind !== "empty";
  const signs = ready !== undefined && ready.signers.length > 0 && !ready.requiresQes;
  const guests = ready?.signers.filter((s) => s.kind === "GUEST") ?? [];

  const pick = (id: string) => {
    setPicked(id);
    setAsking(null);
    setFailed(null);
  };

  /** What was typed, for the fields this text has. */
  const values = () => Object.fromEntries((ready?.fields ?? []).flatMap((f) => (f.state === "EMPTY" && typed[f.key] !== undefined ? [[f.key, typed[f.key]]] : [])));

  const firstEmpty = () => {
    if (lack?.kind !== "empty") return false;
    setAsking(lack.fields[0].key);
    return true;
  };

  const save = async () => {
    if (!picked || firstEmpty()) return;
    setBusy("save");
    setFailed(null);
    const result = await answered(generateDocumentAction({ id: picked, userId: person.id, values: values() }));
    setBusy(null);
    if (result.status !== ActionStatus.SUCCESS) return setFailed(result.errorMessage ?? t("noPdf"));
    showSuccess(t("saved"));
    onMade();
    onClose();
  };

  const send = async (signers?: SignerInput[]) => {
    if (!picked || firstEmpty()) return;
    if (guests.length > 0 && !signers) return setAskingGuests(true);
    setBusy("send");
    setFailed(null);
    const result = await answered(sendForSignatureAction({ templateId: picked, userId: person.id, signers, values: values() }));
    setBusy(null);
    setAskingGuests(false);
    if (result.status !== ActionStatus.SUCCESS || !result.data) return setFailed(result.errorMessage ?? t("noPdf"));
    const step = Math.min(...result.data.signers.map((s) => s.order));
    const first = result.data.signers.filter((s) => s.order === step).map((s) => (s.userId === person.id ? person.firstName : firstWordOf(s.name)));
    showSuccess(tSigning("sentFirst", { names: listInSentence(first, "conjunction", locale), count: first.length }));
    onMade();
    onClose();
  };

  const lackLine = () => {
    if (!lack) return null;
    const field = label(lack.fields[0].key);
    if (lack.kind === "gone") return t("gone", { field });
    if (lack.kind === "hidden") return t("hidden", { field, name: person.name });
    if (lack.kind === "empty") return t("empty", { count: lack.fields.length, field, rest: lack.fields.length - 1 });
    return t(lack.kind, { field });
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && busy === null && onClose()}>
        <DialogContent frame="simple" className="flex h-[min(1000px,calc(100dvh-2rem))] flex-col gap-5 overflow-hidden sm:max-w-[1120px]">
          <DialogTitle className="shrink-0 truncate pr-10" title={person.name}>
            {t("title", { name: person.name })}
          </DialogTitle>
          <DialogDescription className="sr-only">{t("description")}</DialogDescription>
          <div className="flex min-h-0 flex-1 gap-6 max-md:flex-col">
            <div className="flex w-[300px] shrink-0 flex-col gap-4 max-md:w-full">
              <div className="relative">
                <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tertiary" />
                <Input className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={tTemplates("find")} aria-label={tTemplates("find")} />
              </div>
              <ul aria-label={t("templates")} className="flex min-h-0 flex-col gap-0.5 overflow-y-auto max-md:max-h-44">
                {shown.map((template) => {
                  const on = template.id === picked;
                  return (
                    <li key={template.id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        disabled={busy !== null}
                        onClick={() => pick(template.id)}
                        className={cn("flex w-full min-w-0 flex-col rounded-popover px-3 py-2.5 text-left outline-none focus-visible:shadow-focus", on ? "bg-accent-subtle" : "hover:bg-subtle")}
                      >
                        <span title={template.name} className={cn("w-full truncate text-body font-medium", on ? "text-accent-text" : "text-primary")}>
                          {template.name}
                        </span>
                        <span className="w-full truncate text-label font-normal text-tertiary">{whoSigns(template).text}</span>
                      </button>
                    </li>
                  );
                })}
                {shown.length === 0 && <li className="px-3 py-2.5 text-body text-tertiary">{tTemplates("list.notFound")}</li>}
              </ul>
            </div>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
              {failed ? (
                <Line tone="declined">
                  <span className="min-w-0 flex-1">{failed}</span>
                </Line>
              ) : (
                lack && (
                  <Line tone="pending">
                    <span className="min-w-0 flex-1">{lackLine()}</span>
                    {lack.kind === "elsewhere" && (
                      <Link href={personHref(person.id)} className="shrink-0 font-medium hover:underline">
                        {t("openProfile")}
                      </Link>
                    )}
                  </Line>
                )
              )}
              <div role="region" aria-label={t("document")} className="min-h-0 flex-1 overflow-auto rounded-card bg-canvas py-6">
                {readiness.isError ? (
                  <ErrorState compact error={readiness.error} title={t("error")} onRetry={() => void readiness.refetch()} />
                ) : ready && picked ? (
                  <div className="mx-auto w-[700px]">
                    <DocumentPage
                      key={picked}
                      id={picked}
                      ready={ready}
                      firstName={person.firstName}
                      typed={typed}
                      asking={asking}
                      onAsk={(key) => {
                        const field = ready.fields.find((f) => f.key === key);
                        setAsking(field && canBeTyped(field) ? key : null);
                      }}
                      onTyped={(key, value) => setTyped((all) => ({ ...all, [key]: value }))}
                    />
                  </div>
                ) : (
                  <PageSkeleton />
                )}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 justify-end gap-2">
            {stuck ? (
              <Button type="button" variant="secondary" onClick={onClose}>
                {t("close")}
              </Button>
            ) : (
              <>
                <Button type="button" variant={signs ? "secondary" : "primary"} disabled={!ready || busy === "send"} loading={busy === "save"} onClick={() => void save()}>
                  {t("save")}
                </Button>
                {signs && (
                  <Button type="button" disabled={busy === "save"} loading={busy === "send"} onClick={() => void send()}>
                    {t("send")}
                  </Button>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
      {askingGuests && <GuestsWindow guests={guests} busy={busy === "send"} onSend={(signers) => void send(signers)} onClose={() => setAskingGuests(false)} />}
    </>
  );
};
