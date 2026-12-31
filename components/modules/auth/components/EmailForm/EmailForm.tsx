"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { isEmail } from "@/lib/email";

/**
 * A form that asks for one address and sends something to it. The state belongs to the screen, so the address is still
 * there when the person comes back from "Check your email". `send` answers null when it went, else the refusal to show.
 */
export const useEmailForm = ({ send, onSent }: { send: (address: string) => Promise<string | null>; onSent: (address: string) => void }) => {
  const t = useTranslations("auth");
  const [email, setEmail] = React.useState("");
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  return {
    email,
    fieldError,
    error,
    busy,
    type: (value: string) => {
      setEmail(value);
      setFieldError(null);
    },
    submit: async (e: React.FormEvent) => {
      e.preventDefault();
      if (busy) return;
      const address = email.trim();
      if (!address) return setFieldError(t("fields.emailRequired"));
      if (!isEmail(address)) return setFieldError(t("fields.emailInvalid"));
      setBusy(true);
      setError(null);
      const refused = await send(address);
      setBusy(false);
      if (refused) setError(refused);
      else onSent(address);
    },
  };
};

export function EmailForm({ form, id, label, submitLabel }: {
  form: ReturnType<typeof useEmailForm>;
  id: string;
  /** The field's label element, tied to `id`. */
  label: React.ReactNode;
  submitLabel: string;
}) {
  const t = useTranslations("auth");
  return (
    <form onSubmit={form.submit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {label}
        <Input
          id={id}
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => form.type(e.currentTarget.value)}
          aria-invalid={Boolean(form.fieldError)}
          className="h-11"
          autoFocus
        />
        <FieldError>{form.fieldError}</FieldError>
      </div>
      <FormError message={form.error} />
      <Button type="submit" size="lg" className="w-full" loading={form.busy} loadingLabel={t("busy.sending")}>
        {submitLabel}
      </Button>
    </form>
  );
}
