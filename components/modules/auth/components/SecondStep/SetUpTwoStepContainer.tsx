"use client";

import { copyText } from "@/lib/clipboard";
import { saveBlob } from "@/lib/saveBlob";
import { errorCodes } from "@/lib/errors/codes";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, Copy01Icon, Download01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import { Button, buttonVariants } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Label } from "@/components/desact/label";
import { Icon } from "@/components/desact/icon";
import { FieldError } from "@/components/desact/field-error";
import { AuthHeading, AuthSplit, CodeInput, type AuthBrand } from "@/components/modules/auth/layout";
import { useAuthService } from "@/components/modules/auth/hooks/useAuthService";
import { ApiError } from "@/components/clients/exceptions";
import { messageForError } from "@/lib/errors/errorMessages";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useEnrolmentQr } from "@/components/modules/mfa/pieces";
import { confirmMfaReplacementAction, startMfaReplacementAction } from "@/components/modules/mfa/actions";

/*
 * Two-step setup inside a login, because the company requires it — no back arrow. `replace` ("Set up again") talks to
 * the signed-in replacement; the old phone keeps working until the new one's first code is right.
 */

const CODE_WRONG = new Set<string>([errorCodes.auth.MFA_CODE_INVALID, errorCodes.auth.MFA_CODE_WRONG]);

type Enrolment = { otpauthUri: string; secret: string };
/** A confirm's outcome, whichever way it went: the codes, or the code of the refusal and its sentence. */
type Confirmed = { codes: string[] } | { errorCode?: string; message: string | null };

/** Null when the start was refused or the server failed: one answer either way. */
async function startReplacement(): Promise<Enrolment | null> {
  const res = await startMfaReplacementAction();
  return res.status === ActionStatus.SUCCESS && res.data ? res.data : null;
}

async function confirmReplacement(code: string): Promise<Confirmed> {
  const res = await confirmMfaReplacementAction(code);
  if (res.status === ActionStatus.SUCCESS && res.data) return { codes: res.data.backupCodes };
  return { errorCode: res.code, message: res.errorMessage ?? null };
}

/** `onCopy` hears whether the text reached the clipboard: the sentence for a refusal is the page's to place. */
function CopyButton({ text, label, done, onCopy }: { text: string; label: string; done: string; onCopy: (copied: boolean) => void }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <Button
      type="button"
      variant="secondary"
      className="gap-1.5"
      onClick={async () => {
        const reached = await copyText(text);
        setCopied(reached);
        onCopy(reached);
        if (reached) window.setTimeout(() => setCopied(false), 2000);
      }}
    >
      <Icon icon={copied ? Tick02Icon : Copy01Icon} size="sm" />
      {copied ? done : label}
    </Button>
  );
}

export function SetUpTwoStepContainer({ brand, returnTo, replace = false }: { brand: AuthBrand; returnTo: string; replace?: boolean }) {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const auth = useAuthService();
  const [enrolment, setEnrolment] = React.useState<Enrolment | null>(null);
  const { qr, keyShown, showKey } = useEnrolmentQr(enrolment?.otpauthUri, 168);
  const [code, setCode] = React.useState("");
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [codes, setCodes] = React.useState<string[] | null>(null);
  const [saved, setSaved] = React.useState(false);
  const [savedError, setSavedError] = React.useState(false);
  const [copyFailed, setCopyFailed] = React.useState(false);
  const onCopy = (copied: boolean) => setCopyFailed(!copied);

  // One start per page: every start makes a new secret on the server, so a second one (React's dev double effect, a
  // remount) would leave the page showing a key the server no longer holds.
  const started = React.useRef(false);
  React.useEffect(() => {
    if (started.current) return;
    started.current = true;
    (replace ? startReplacement() : auth.enrolAtSignInStart())
      .then((e) => (e ? setEnrolment(e) : setFailed(true)))
      .catch(() => setFailed(true));
  }, [auth, replace]);

  const confirm = async (value: string = code) => {
    if (busy) return;
    setCopyFailed(false);
    if (value.length < 6) {
      setFieldError(t("fields.codeRequired"));
      return;
    }
    setBusy(true);
    setFieldError(null);
    try {
      if (replace) {
        const res = await confirmReplacement(value);
        if ("codes" in res) setCodes(res.codes);
        else setFieldError(res.errorCode && CODE_WRONG.has(res.errorCode) ? t("setUp.wrongCode") : res.message);
        return;
      }
      const res = await auth.enrolAtSignInConfirm(value);
      setCodes(res.backupCodes);
    } catch (error) {
      if (error instanceof ApiError && error.code && CODE_WRONG.has(error.code)) setFieldError(t("setUp.wrongCode"));
      else setFieldError(messageForError(error));
    } finally {
      setBusy(false);
    }
  };

  if (failed) {
    return (
      <AuthSplit brand={brand}>
        <AuthHeading icon={Alert02Icon} title={t("setUp.failedTitle")} lead={t("setUp.failedBody")} />
        <a href="/login" className={buttonVariants({ size: "lg", className: "w-full" })}>{t("setUp.logInAgain")}</a>
      </AuthSplit>
    );
  }

  if (codes) {
    const text = codes.join("\n");
    const download = () => saveBlob(new Blob([`${text}\n`], { type: "text/plain" }), "backup-codes.txt");
    return (
      <AuthSplit brand={brand}>
        <AuthHeading title={t("setUp.codesTitle")} lead={t("setUp.codesLead")} />
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-popover bg-mist px-5 py-4 font-mono text-body font-medium tracking-[0.04em] text-primary">
          {codes.map((c) => <li key={c} className="text-center">{c}</li>)}
        </ul>
        <div>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" className="gap-1.5" onClick={download}>
              <Icon icon={Download01Icon} size="sm" />
              {t("setUp.download")}
            </Button>
            <CopyButton text={text} label={t("setUp.copy")} done={t("setUp.copied")} onCopy={onCopy} />
          </div>
          <FieldError>{copyFailed ? tCommon("states.copyFailed") : null}</FieldError>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Checkbox id="codes-saved" checked={saved} onCheckedChange={(v) => { setSaved(Boolean(v)); setSavedError(false); }} />
            <Label htmlFor="codes-saved">{t("setUp.saved")}</Label>
          </div>
          <FieldError>{savedError ? t("setUp.confirmSaved") : null}</FieldError>
        </div>
        <Button type="button" size="lg" className="w-full" onClick={() => (saved ? window.location.assign(returnTo) : setSavedError(true))}>
          {t("setUp.continue")}
        </Button>
      </AuthSplit>
    );
  }

  return (
    <AuthSplit brand={brand} long>
      <AuthHeading
        title={t("setUp.title")}
        lead={replace
          ? t("setUp.replaceLead")
          : t("setUp.lead", { company: brand.kind === "company" ? brand.name : "noddo" })}
      />
      <div className="flex flex-col gap-3">
        <p className="text-label font-medium text-primary">{t("setUp.scan")}</p>
        <div className="flex size-[184px] items-center justify-center rounded-control border border-divider bg-card">
          {qr && (
            // eslint-disable-next-line @next/next/no-img-element -- a data URL drawn here
            <img src={qr} alt={t("mfa.enrolment.qrAlt")} width={168} height={168} />
          )}
        </div>
        {keyShown && enrolment ? (
          <div className="flex flex-col gap-2">
            <p className="text-hint text-tertiary">{t("setUp.keyLead")}</p>
            <code className="block break-all rounded-popover bg-mist px-4 py-3 font-mono text-body">
              {enrolment.secret.replace(/(.{4})/g, "$1 ").trim()}
            </code>
            <div>
              <CopyButton text={enrolment.secret} label={t("setUp.copyKey")} done={t("setUp.copied")} onCopy={onCopy} />
              <FieldError>{copyFailed ? tCommon("states.copyFailed") : null}</FieldError>
            </div>
          </div>
        ) : (
          <Button type="button" variant="link" className="self-start text-label" onClick={showKey}>{t("setUp.cantScan")}</Button>
        )}
      </div>
      <form noValidate className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void confirm(); }}>
        <p className="text-label font-medium text-primary">{t("setUp.enterCode")}</p>
        <CodeInput
          label={t("fields.appCode")}
          value={code}
          onChange={(v) => { setCode(v); setFieldError(null); }}
          onComplete={(v) => void confirm(v)}
          invalid={Boolean(fieldError)}
          disabled={busy || !enrolment}
        />
        <FieldError>{fieldError}</FieldError>
        <Button type="submit" size="lg" className="mt-4 w-full" loading={busy} loadingLabel={t("busy.turningOn")}>
          {t("setUp.turnOn")}
        </Button>
      </form>
    </AuthSplit>
  );
}
