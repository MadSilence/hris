"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { DocumentSendingDTO, SendingFieldState, SendingPersonRow, SendingValues } from "@/api/modules/documentSendings/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { NodRing } from "@/components/desact/nod";
import { FormError, referenceFor } from "@/components/feedback/FormError";
import { ErrorState } from "@/components/feedback/ErrorState";
import { firstNameOf } from "@/components/modules/forms/send";
import { useInvalidateSigning } from "@/components/modules/signing/hooks/useSigning";
import { DatePicker } from "@/components/ui/DatePicker";
import { FieldValueInput } from "@/components/ui/FieldValueInput";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { personHref } from "@/components/ui/PersonName";
import { errorCodes } from "@/lib/errors/codes";
import { showSuccess } from "@/lib/errors/errorToast";
import { retryPersonAction, type RetryResult } from "../actions";
import { useSendingFields } from "../hooks";
import { useFieldLabel } from "@/components/modules/settings/modules/documentTemplates/hooks";
import { fieldKeysOf, useLeftOutReason } from "../lib/leftOutReason";

const isBlank = (value: unknown) => value === undefined || value === null || (typeof value === "string" ? value.trim() === "" : Array.isArray(value) && value.length === 0);

const canBeTyped = (field: SendingFieldState) => field.fill === "SAVES" || field.fill === "ASKS";

/** The fields one person lacks, typed here and sent with. */
const FillIn: React.FC<{
  sendingId: string;
  row: SendingPersonRow;
  busy: boolean;
  refusal: RetryResult | null;
  onSend: (values: SendingValues) => void;
}> = ({ sendingId, row, busy, refusal, onSend }) => {
  const t = useTranslations("documentSendings.leftOut");
  const labelOf = useFieldLabel();
  const fields = useSendingFields(sendingId, row.id, true);
  const [values, setValues] = React.useState<SendingValues>({});
  const [tried, setTried] = React.useState(false);
  const id = React.useId();
  const body = React.useRef<HTMLDivElement>(null);
  const loaded = fields.data !== undefined;

  // "Fill in" is gone once pressed, so the focus goes to what it opened.
  React.useEffect(() => {
    if (loaded) body.current?.querySelector<HTMLElement>("input, textarea, a, button")?.focus();
  }, [loaded]);

  if (fields.isError) return <ErrorState compact error={fields.error} title={t("error")} onRetry={() => void fields.refetch()} />;
  if (!fields.data) return <NodRing size="sm" />;

  const lacking = fields.data.filter((field) => field.state !== "FILLED");
  const blocked = lacking.filter((field) => !canBeTyped(field));
  const first = firstNameOf(row.person) ?? "";

  if (blocked.length > 0) {
    return (
      <div ref={body} className="flex flex-col gap-1.5 text-label font-normal text-secondary">
        {blocked.map((field) => {
          const words = { field: field.name ?? labelOf(field.key) };
          return (
            <p key={field.key}>
              {field.state === "UNKNOWN" ? t("unknown", words) : field.state === "HIDDEN" ? t("hidden", words) : field.fill === "ELSEWHERE" ? t("elsewhere", words) : t("notAllowed", words)}
            </p>
          );
        })}
        {row.person && blocked.some((field) => field.fill === "ELSEWHERE") && (
          <Link href={personHref(row.person.id)} className="w-fit rounded-control text-body font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus">
            {t("openProfile")}
          </Link>
        )}
      </div>
    );
  }

  // Still empty after a send: the row's own reason is out of sight while this is open.
  const missing = refusal?.code === errorCodes.document.DOCUMENT_TEMPLATE_VALUES_MISSING;
  const about = refusal?.params ?? [];
  const errorOf = (key: string): string | null => {
    if (tried && isBlank(values[key])) return t("need");
    if (!refusal || !about.includes(key)) return null;
    return missing ? t("empty", { field: labelOf(key) }) : (refusal.errorMessage ?? null);
  };
  const said = lacking.some((field) => about.includes(field.key));
  const submit = () => {
    setTried(true);
    if (lacking.some((field) => isBlank(values[field.key]))) return;
    onSend(Object.fromEntries(lacking.map((field) => [field.key, values[field.key]])));
  };
  const button = (
    <Button type="button" className="shrink-0" loading={busy} onClick={submit}>
      {lacking.length === 0 ? t("sendAgain") : t("saveAndSend")}
    </Button>
  );

  return (
    <div ref={body} className="flex flex-col gap-3">
      {lacking.map((field, i) => {
        const label = field.name ?? labelOf(field.key);
        const error = errorOf(field.key);
        const inputId = `${id}-${i}`;
        const change = (value: unknown) => {
          setValues((all) => ({ ...all, [field.key]: value }));
        };
        return (
          <div key={field.key} className="flex flex-col gap-2">
            <label htmlFor={inputId} className="text-label font-medium text-primary">{label}</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="min-w-0 flex-1">
                {field.type === "DATE" ? (
                  <DatePicker
                    id={inputId}
                    ariaLabel={label}
                    className="w-full"
                    value={typeof values[field.key] === "string" ? (values[field.key] as string) : ""}
                    onChange={change}
                    invalid={Boolean(error)}
                    placeholder={t("pickDate")}
                  />
                ) : (
                  <FieldValueInput
                    id={inputId}
                    aria-label={label}
                    type={field.type}
                    options={field.options.map((option) => ({ id: option.id, label: option.name }))}
                    value={values[field.key] ?? ""}
                    onChange={change}
                    required
                    invalid={Boolean(error)}
                  />
                )}
              </div>
              {i === lacking.length - 1 && button}
            </div>
            {error ? (
              <FieldError className="mt-0">{error}</FieldError>
            ) : (
              <p className="text-label font-normal text-tertiary">{t(field.fill === "ASKS" ? "asksForChange" : "savedToProfile", { name: first })}</p>
            )}
          </div>
        );
      })}
      {lacking.length === 0 && <div>{button}</div>}
      {refusal && !said && (
        <FormError message={refusal.errorMessage} reference={referenceFor(refusal.errorMessage, refusal.requestId, refusal.code)} />
      )}
    </div>
  );
};

/** One person who did not get the document: why, and the way to fix it here when there is one. */
export const LeftOutRow: React.FC<{ sending: Pick<DocumentSendingDTO, "id" | "mayManage" | "status">; row: SendingPersonRow }> = ({ sending, row }) => {
  const t = useTranslations("documentSendings.leftOut");
  const tPeople = useTranslations("documentSendings.page.people");
  const reasonOf = useLeftOutReason();
  const invalidate = useInvalidateSigning();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [refusal, setRefusal] = React.useState<RetryResult | null>(null);
  const name = row.person?.name ?? tPeople("former");
  const mayTry = sending.mayManage && sending.status === "SENT" && row.person !== null;
  const lacksFields = row.skip !== null && fieldKeysOf(row.skip).length > 0;
  const refused = row.skip?.code === errorCodes.document.DOCUMENT_ACCESS_DENIED;

  const retry = async (values: SendingValues) => {
    setBusy(true);
    setRefusal(null);
    const result = await retryPersonAction({ id: sending.id, recipientId: row.id, values });
    if (result.status === ActionStatus.SUCCESS) showSuccess(t("sentTo", { name: firstNameOf(row.person) ?? name }));
    else setRefusal(result);
    // A refusal may be a new reason, which the person's row then says.
    await invalidate();
    setBusy(false);
  };

  return (
    <li className="flex flex-col gap-3 border-t border-divider py-3 first:border-t-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <PersonAvatar name={name} avatarUrl={row.person?.avatarUrl} size={24} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body font-medium text-primary">{name}</span>
          {row.person?.jobTitle && <span className="truncate text-hint text-tertiary">{row.person.jobTitle}</span>}
        </span>
        {!open && (
          <span className="flex items-center gap-3 max-sm:w-full max-sm:pl-9">
            <span className="text-label font-normal text-tertiary">{reasonOf(row.skip)}</span>
            {mayTry && lacksFields && (
              <Button type="button" variant="link" size="sm" className="shrink-0 text-body font-medium" aria-label={t("fillInNamed", { name })} onClick={() => setOpen(true)}>
                {t("fillIn")}
              </Button>
            )}
            {mayTry && !lacksFields && !refused && (
              <Button type="button" variant="link" size="sm" className="shrink-0 text-body font-medium" loading={busy} onClick={() => void retry({})}>
                {t("sendAgain")}
              </Button>
            )}
          </span>
        )}
      </div>
      {open && (
        <div className="sm:pl-9">
          <FillIn sendingId={sending.id} row={row} busy={busy} refusal={refusal} onSend={(values) => void retry(values)} />
        </div>
      )}
      {!open && refusal && (
        <FormError message={refusal.errorMessage} reference={referenceFor(refusal.errorMessage, refusal.requestId, refusal.code)} />
      )}
    </li>
  );
};
