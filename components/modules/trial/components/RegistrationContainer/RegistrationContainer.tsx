"use client";

import { errorCodes } from "@/lib/errors/codes";
import * as React from "react";
import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon, Clock01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Icon } from "@/components/desact/icon";
import { Avatar, AvatarFallback } from "@/components/desact/avatar";
import { FieldError } from "@/components/desact/field-error";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { FormError } from "@/components/feedback/FormError";
import { ApiError } from "@/components/clients/exceptions";
import { AuthAlert, AuthBack, AuthFirstExperience, AuthHeading, AuthOr, ProviderButton } from "@/components/modules/auth/layout";
import { PasswordField } from "@/components/modules/auth/components/PasswordField";
import { EmailCodeStep } from "@/components/modules/auth/components/EmailCodeStep";
import { EmailForm, useEmailForm } from "@/components/modules/auth/components/EmailForm";
import { newPasswordError } from "@/components/modules/auth/password/passwordRules";
import { useTrialService } from "@/components/modules/trial/hooks/useTrialService";
import { messageForError } from "@/lib/errors/errorMessages";
import type { ProviderDraft } from "@/api/modules/auth/services/hrisAuthSessionService";
import { initialsOf } from "@/models/user/personName";
import { CompanyFields, useCompanyFields } from "./CompanyFields";
import { SHARED_PROVIDER_NAME, type SharedProvider } from "@/models/identity";

/*
 * Registering a company. Email first; names, the company and a password come after the address is proved by a code
 * typed in this browser. Google and Microsoft land on the company step with no password. On success the browser goes
 * to the new company's own address, which opens the owner's session there and leads to /setup.
 */

type Step =
  | { kind: "email" }
  | { kind: "code"; email: string }
  | { kind: "details"; email: string }
  | { kind: "provider"; draft: ProviderDraft };

function EmailStep({ providers, failedProvider, onSent }: {
  providers: SharedProvider[];
  failedProvider: SharedProvider | null;
  onSent: (email: string) => void;
}) {
  const t = useTranslations("auth");
  const service = useTrialService();
  const form = useEmailForm({
    send: (address) => service.sendCode(address).then(() => null, messageForError),
    onSent,
  });

  return (
    <>
      <h1 className="text-auth-display text-primary">{t.rich("registration.title", { em: (c) => <em>{c}</em> })}</h1>
      {failedProvider && <AuthAlert>{t("registration.providerFailed", { provider: SHARED_PROVIDER_NAME[failedProvider] })}</AuthAlert>}
      {providers.length > 0 && (
        <>
          <div className="flex flex-col gap-3">
            {providers.map((p) => (
              <ProviderButton key={p} provider={p} href={`/api/auth/provider/start?purpose=SIGNUP&provider=${p}`}
                              label={t("company.continueWith", { provider: SHARED_PROVIDER_NAME[p] })} />
            ))}
          </div>
          <AuthOr />
        </>
      )}
      <EmailForm form={form} id="trial-email" submitLabel={t("registration.continueWithEmail")}
                 label={<label htmlFor="trial-email" className="text-label text-primary">{t("registration.businessEmail")}</label>} />
      {/* The Terms and the Privacy policy have no pages yet: plain words until they do. */}
      <p className="text-hint text-tertiary">{t.rich("registration.terms", { terms: (c) => <span>{c}</span>, privacy: (c) => <span>{c}</span> })}</p>
      <p className="flex flex-wrap items-baseline gap-x-2 text-label font-normal text-tertiary">
        {t.rich("registration.haveAccount", {
          link: (c) => <a href="/login" className="font-medium text-accent-text underline-offset-4 hover:underline">{c}</a>,
        })}
      </p>
    </>
  );
}

function CodeStep({ email, onVerified }: { email: string; onVerified: () => void }) {
  const t = useTranslations("auth");
  const service = useTrialService();
  return (
    <EmailCodeStep
      email={email}
      title={t("registration.codeTitle")}
      lead={(tags) => t.rich("registration.codeLead", tags)}
      submitLabel={t("registration.continue")}
      busyLabel={t("registration.checking")}
      verify={async (code) => {
        await service.verifyCode(email, code);
        onVerified();
      }}
      send={() => service.sendCode(email)}
    />
  );
}

type Details = { firstName: string; lastName: string; companyName: string; subdomain: string };

/** The names and the company, under a header that says who is registering; a password only where no provider vouches for them. */
function DetailsForm({ header, names = {}, withPassword = false, rootDomain, complete, onExpired }: {
  header: React.ReactNode;
  names?: { firstName?: string | null; lastName?: string | null };
  withPassword?: boolean;
  rootDomain: string;
  /** Creates the company and answers where it lives. */
  complete: (details: Details, password: string) => Promise<{ next: string }>;
  onExpired: () => void;
}) {
  const t = useTranslations("auth");
  const [values, setValues] = React.useState({ firstName: names.firstName ?? "", lastName: names.lastName ?? "", password: "" });
  const company = useCompanyFields();
  const [errors, setErrors] = React.useState<Partial<Record<keyof typeof values, string>>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const set = (name: keyof typeof values) => (value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((x) => ({ ...x, [name]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next: typeof errors = {};
    if (!values.firstName.trim()) next.firstName = t("registration.firstNameRequired");
    if (!values.lastName.trim()) next.lastName = t("registration.lastNameRequired");
    if (withPassword) next.password = newPasswordError(t, values.password) ?? undefined;
    setErrors(next);
    const named = company.read();
    if (!named || Object.values(next).some(Boolean)) return;

    setBusy(true);
    setError(null);
    try {
      const { next: to } = await complete({ firstName: values.firstName.trim(), lastName: values.lastName.trim(), ...named }, values.password);
      window.location.assign(to);
    } catch (err) {
      setBusy(false);
      if (err instanceof ApiError && err.code === errorCodes.auth.SIGNUP_DRAFT_EXPIRED) return onExpired();
      if (company.refuse(err)) return;
      if (err instanceof ApiError && err.code === errorCodes.auth.PASSWORD_TOO_COMMON) return setErrors({ password: messageForError(err) });
      setError(messageForError(err));
    }
  };

  const field = (name: "firstName" | "lastName", autoComplete: string) => (
    <div className="flex flex-col gap-2">
      <RequiredLabel htmlFor={`trial-${name}`} required>{t(`registration.${name}`)}</RequiredLabel>
      <Input id={`trial-${name}`} maxLength={255} autoComplete={autoComplete} value={values[name]} onChange={(e) => set(name)(e.currentTarget.value)}
             aria-invalid={Boolean(errors[name])} className="h-11" />
      <FieldError>{errors[name]}</FieldError>
    </div>
  );

  return (
    <>
      {header}
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {field("firstName", "given-name")}
          {field("lastName", "family-name")}
        </div>
        <CompanyFields company={company} rootDomain={rootDomain} />
        {withPassword && (
          <PasswordField id="trial-password" label={t("fields.password")} value={values.password} onChange={set("password")}
                         error={errors.password} hint={t("fields.passwordHint")} autoComplete="new-password" required />
        )}
        <FormError message={error} />
        <Button type="submit" size="lg" className="w-full" loading={busy} loadingLabel={t("registration.creating")}>
          {t("registration.create")}
        </Button>
      </form>
    </>
  );
}

function DetailsStep({ email, rootDomain, onExpired }: { email: string; rootDomain: string; onExpired: () => void }) {
  const t = useTranslations("auth");
  const service = useTrialService();
  return (
    <DetailsForm
      withPassword
      rootDomain={rootDomain}
      onExpired={onExpired}
      complete={(details, password) => service.complete({ ...details, password })}
      header={
        <>
          <AuthHeading title={t("registration.detailsTitle")} />
          <p className="flex items-center gap-2 text-body text-secondary">
            <Icon icon={CheckmarkCircle02Icon} size="sm" className="text-status-approved-icon" />
            <span>{t.rich("registration.confirmed", { email, b: (c) => <b className="font-medium text-primary [overflow-wrap:anywhere]">{c}</b> })}</span>
          </p>
        </>
      }
    />
  );
}

/** Back from Google or Microsoft: who they are (read-only, with *Not you?*), names pre-filled, the company. */
function ProviderDetailsStep({ draft, rootDomain, onExpired }: { draft: ProviderDraft; rootDomain: string; onExpired: () => void }) {
  const t = useTranslations("auth");
  const service = useTrialService();
  const providerName = SHARED_PROVIDER_NAME[draft.provider];
  const fullName = [draft.firstName, draft.lastName].filter(Boolean).join(" ");
  const initials = initialsOf(fullName || draft.email);

  return (
    <DetailsForm
      names={draft}
      rootDomain={rootDomain}
      onExpired={onExpired}
      complete={(details) => service.completeWithProvider(details)}
      header={
        <>
          <AuthHeading title={t("registration.detailsTitle")} lead={t("registration.continuingWith", { provider: providerName })} />
          <div className="flex items-center gap-3 rounded-control border border-field px-3 py-2.5">
            <Avatar className="size-8"><AvatarFallback name={fullName || draft.email}>{initials}</AvatarFallback></Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
              {fullName && <span className="text-body font-medium text-primary [overflow-wrap:anywhere]">{fullName}</span>}
              <span className="text-hint text-tertiary [overflow-wrap:anywhere]">{draft.email}</span>
            </div>
            <a href="/api/auth/register/provider-forget" className="shrink-0 text-body text-accent hover:underline">{t("registration.notYou")}</a>
          </div>
        </>
      }
    />
  );
}

export function ExpiredStep() {
  const t = useTranslations("auth");
  return (
    <>
      <AuthHeading icon={Clock01Icon} title={t("registration.expiredTitle")} lead={t("registration.expiredBody")} />
      <a href="/api/auth/register/provider-forget" className="inline-flex h-11 w-full items-center justify-center rounded-control bg-accent px-4.5 text-card-title font-medium text-on-accent hover:bg-accent-hover">
        {t("registration.startAgain")}
      </a>
    </>
  );
}

export function RegistrationContainer({ rootDomain, providers = [], failedProvider = null, providerDraft = null }: {
  /** What every company's address ends with. */
  rootDomain: string;
  providers?: SharedProvider[];
  failedProvider?: SharedProvider | null;
  /** Back from Google or Microsoft: the company step, or its expired form when the draft has run out. */
  providerDraft?: ProviderDraft | "expired" | null;
}) {
  const [step, setStep] = React.useState<Step | { kind: "expired" }>(() =>
    providerDraft === "expired" ? { kind: "expired" } : providerDraft ? { kind: "provider", draft: providerDraft } : { kind: "email" });

  // The address follows the step. Replaced, not pushed: the email being proved lives only here, so Back leaves the
  // registration instead of landing on a step that no longer knows its address.
  const path = step.kind === "email" ? "/signup" : step.kind === "code" ? "/signup/verify"
    : step.kind === "expired" ? null : "/signup/company";
  React.useEffect(() => {
    if (!path || !window.location.pathname.startsWith("/signup") || window.location.pathname === path) return;
    window.history.replaceState(window.history.state, "", path);
  }, [path]);

  const back =
    step.kind === "code" ? <AuthBack onClick={() => setStep({ kind: "email" })} />
      : step.kind === "details" ? <AuthBack onClick={() => setStep({ kind: "code", email: step.email })} />
        : undefined;

  return (
    <AuthFirstExperience flow="signup" back={back} long={step.kind === "details" || step.kind === "provider"}>
      {step.kind === "email" && (
        <EmailStep providers={providers} failedProvider={failedProvider} onSent={(email) => setStep({ kind: "code", email })} />
      )}
      {step.kind === "code" && <CodeStep email={step.email} onVerified={() => setStep({ kind: "details", email: step.email })} />}
      {step.kind === "details" && <DetailsStep email={step.email} rootDomain={rootDomain} onExpired={() => setStep({ kind: "expired" })} />}
      {step.kind === "provider" && <ProviderDetailsStep draft={step.draft} rootDomain={rootDomain} onExpired={() => setStep({ kind: "expired" })} />}
      {step.kind === "expired" && <ExpiredStep />}
    </AuthFirstExperience>
  );
}
