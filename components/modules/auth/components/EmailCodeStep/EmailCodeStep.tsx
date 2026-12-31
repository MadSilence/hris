"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Mail01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { AuthHeading, CodeInput } from "@/components/modules/auth/layout";
import { CodeErrorMessage, ResendLine, codeErrorOf, type CodeError } from "@/components/modules/auth/components/ResendLine";
import { messageForError } from "@/lib/errors/errorMessages";

type LeadTags = { email: string; b: (chunks: React.ReactNode) => React.ReactNode };

/** Six digits from an email, typed in the browser that asked for them: logging in, and proving a new company's address. */
export function EmailCodeStep({ email, title, lead, submitLabel, busyLabel, verify, send }: {
  email: string;
  title: string;
  lead: (tags: LeadTags) => React.ReactNode;
  submitLabel: string;
  busyLabel: string;
  /** The code was right, and the caller has moved on: the step stays busy until it is gone. Throws a refusal. */
  verify: (code: string) => Promise<void>;
  /** A new code to the same address. Throws a refusal. */
  send: () => Promise<unknown>;
}) {
  const t = useTranslations("auth");
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<CodeError>(null);
  // The code was spent by wrong tries: until a new one is sent, it is never called "expired".
  const usedUp = React.useRef(false);
  const [busy, setBusy] = React.useState(false);

  const submit = async (value: string = code) => {
    if (busy) return;
    if (value.length < 6) return setError({ kind: "text", message: t("fields.codeRequired") });
    setBusy(true);
    setError(null);
    try {
      await verify(value);
    } catch (err) {
      const refusal = codeErrorOf(err, usedUp.current);
      if (refusal?.kind === "tooMany") usedUp.current = true;
      setError(refusal);
      setBusy(false);
    }
  };

  const sendAgain = async (): Promise<string | null> => {
    try {
      await send();
      usedUp.current = false;
      return null;
    } catch (err) {
      return messageForError(err);
    }
  };

  return (
    <>
      <AuthHeading
        icon={Mail01Icon}
        tone="accent"
        title={title}
        lead={lead({ email, b: (c) => <b className="font-medium text-primary [overflow-wrap:anywhere]">{c}</b> })}
      />
      <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <div className="flex flex-col gap-2">
          <CodeInput label={t("fields.code")} value={code} onChange={(v) => { setCode(v); setError(null); }}
                     onComplete={(v) => void submit(v)} invalid={Boolean(error)} disabled={busy} autoFocus />
          <FieldError>
            {error && (
              <CodeErrorMessage error={error} onSend={sendAgain}
                                onSent={(refused) => { setCode(""); setError(refused ? { kind: "text", message: refused } : null); }} />
            )}
          </FieldError>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={busy} loadingLabel={busyLabel}>
          {submitLabel}
        </Button>
      </form>
      {/* Resending clears the refusal and empties the boxes. */}
      <ResendLine kind="code" onResend={sendAgain} onSent={() => { setCode(""); setError(null); }} />
    </>
  );
}
