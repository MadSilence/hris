"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/desact/button";
import { InlineAlert } from "@/components/desact/alert";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { Key01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ChangePasswordModal } from "@/components/modules/auth/components/ChangePasswordModal";
import { PasswordField } from "@/components/modules/auth/components/PasswordField";
import { PasswordRuleTicks } from "@/components/modules/auth/password/PasswordRuleTicks";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { PASSWORD_MIN_LENGTH } from "@/components/modules/auth/password/passwordRules";
import { withStepUp, withStepUpAction } from "@/components/modules/mfa/stepUp";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useImpersonationContext } from "@/components/providers/ImpersonationProvider";
import type { SignInOverviewDTO } from "@/api/modules/identity/services";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { disconnectAccountAction, setFirstPasswordAction } from "../actions/personalSignInActions";
import { RemovePasswordDialog } from "./RemovePasswordDialog";

export const SIGN_IN_OVERVIEW_QK = ["ME", "SIGN_IN"] as const;

type Provider = "GOOGLE" | "MICROSOFT";
const LABEL: Record<Provider, string> = { GOOGLE: "Google", MICROSOFT: "Microsoft" };

/** What the page was opened with after a provider's round trip (`?provider=…`, `&inUse=1`). */
export type ProviderReturn = "connected" | "confirmed" | "failed" | "inUse" | null;

/**
 * *My Preferences → Ways to log in*: the password — set it when there is none,
 * remove it while another way in remains — and Google and Microsoft, connected or not. Every change asks "confirm it is
 * you" first; the last way in cannot go, and Java says so in one sentence.
 */
export function SignInMethodsSection({ returned = null }: { returned?: ProviderReturn }) {
  const t = useTranslations("settings");
  const { internalApiClient } = useAppDataContext();
  const queryClient = useQueryClient();
  // Somebody acting as this person sees none of their ways in.
  const { isImpersonating } = useImpersonationContext();
  const overview = useQuery<SignInOverviewDTO>({
    queryKey: SIGN_IN_OVERVIEW_QK,
    queryFn: () => internalApiClient.get<SignInOverviewDTO>("/me/sign-in"),
    enabled: !isImpersonating,
  });
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [setting, setSetting] = React.useState(false);
  const [changing, setChanging] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);
  const [leaving, setLeaving] = React.useState<Provider | null>(null);
  const [leaveError, setLeaveError] = React.useState<string | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: SIGN_IN_OVERVIEW_QK });

  const connect = async (provider: Provider) => {
    setBusy(provider);
    setError(null);
    try {
      const res = await withStepUp(() => internalApiClient.post<{ redirectUrl: string }>("/auth/provider/person",
        { purpose: "CONNECT", provider, returnTo: "/preferences" }));
      window.location.assign(res.redirectUrl);
    } catch (e) {
      setError(messageForError(e));
      setBusy(null);
    }
  };

  if (isImpersonating) return <p className="text-body text-tertiary">{t("signIn.hiddenWhileActing")}</p>;
  if (!overview.data) return null;
  const data = overview.data;
  const providers = Array.from(new Set<Provider>([...data.offered, ...data.accounts.map((a) => a.provider)]));

  const onlyWay = !data.hasPassword && data.accounts.length === 1;
  // The way in that stays once the password goes: a connected account the company offers, else its single sign-on.
  const remaining = data.accounts.find((a) => data.offered.includes(a.provider))?.provider ?? "SSO";

  const disconnect = async () => {
    if (!leaving) return;
    const provider = leaving;
    setBusy(provider);
    setLeaveError(null);
    const res = await withStepUpAction(() => disconnectAccountAction(provider));
    setBusy(null);
    if (res.status !== ActionStatus.SUCCESS) return setLeaveError(res.errorMessage ?? null);
    setLeaving(null);
    await refresh();
    showSuccess(t("signIn.disconnected", { provider: LABEL[provider] }));
  };

  return (
    <div>
      {returned === "connected" && <InlineAlert tone="approved" className="mb-2">{t("signIn.connected")}</InlineAlert>}
      {returned === "failed" && <InlineAlert tone="declined" className="mb-2">{t("signIn.failed")}</InlineAlert>}
      {returned === "inUse" && <InlineAlert tone="declined" className="mb-2">{t("signIn.inUse")}</InlineAlert>}

      <div className="flex min-h-12 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Icon icon={Key01Icon} className="flex-none text-tertiary" />
          <div className="min-w-0">
            <p className="text-body font-medium text-primary">{t("signIn.password")}</p>
            {!data.hasPassword && <p className="text-label font-normal text-tertiary">{t("signIn.noPassword")}</p>}
          </div>
        </div>
        <div className="flex flex-none items-center gap-6">
          {data.hasPassword ? (
            <>
              {data.passwordRemovable && (
                <Button type="button" variant="link" size="sm" disabled={busy !== null} onClick={() => setRemoving(true)}>
                  {t("signIn.removePassword")}
                </Button>
              )}
              <Button type="button" variant="secondary" size="sm" disabled={busy !== null} onClick={() => setChanging(true)}>
                {t("signIn.changePassword")}
              </Button>
            </>
          ) : (
            <Button type="button" variant="secondary" size="sm" disabled={busy !== null} onClick={() => setSetting(true)}>
              {t("signIn.setPassword")}
            </Button>
          )}
        </div>
      </div>

      {providers.map((provider) => {
        const account = data.accounts.find((a) => a.provider === provider);
        const offered = data.offered.includes(provider);
        return (
          <div key={provider} className="flex min-h-12 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- a fixed brand mark, served as is */}
              <img src={`/brand/providers/${provider.toLowerCase()}.png`} alt="" width={20} height={20} className="shrink-0" />
              <div className="min-w-0">
                <p className="text-body font-medium text-primary">{LABEL[provider]}</p>
                <p className="text-label font-normal text-tertiary [overflow-wrap:anywhere]">
                  {account
                    ? onlyWay ? t("signIn.onlyWay", { email: account.email ?? "" }) : account.email
                    : t("signIn.notConnected")}
                </p>
                {account && !offered && <p className="text-label font-normal text-tertiary">{t("signIn.notOffered")}</p>}
              </div>
            </div>
            {account ? (
              // The last way in cannot go, so it has no button to press.
              !onlyWay && (
                <Button type="button" variant="secondary" size="sm" disabled={busy !== null} onClick={() => setLeaving(provider)}>
                  {t("signIn.disconnect")}
                </Button>
              )
            ) : offered && (
              <Button type="button" variant="secondary" size="sm" disabled={busy !== null} onClick={() => connect(provider)}>
                {busy === provider ? t("signIn.connecting") : t("signIn.connect")}
              </Button>
            )}
          </div>
        );
      })}

      <FormError message={error} />
      <SetPasswordDialog open={setting} onClose={() => setSetting(false)} onDone={refresh} />
      <ChangePasswordModal
        open={changing}
        onCloseAction={() => setChanging(false)}
        onRemovePasswordAction={data.passwordRemovable ? () => { setChanging(false); setRemoving(true); } : undefined}
      />
      <RemovePasswordDialog open={removing} provider={remaining} onClose={() => setRemoving(false)} onDone={refresh} />
      <ConfirmActionModal
        isOpen={leaving !== null}
        title={t("signIn.disconnectTitle", { provider: leaving ? LABEL[leaving] : "" })}
        description={t("signIn.disconnectBody", {
          email: data.accounts.find((a) => a.provider === leaving)?.email ?? "",
          hasPassword: data.hasPassword ? "yes" : "no",
        })}
        confirmLabel={t("signIn.disconnect")}
        destructive
        isLoading={busy !== null}
        errorMessage={leaveError}
        onConfirmAction={disconnect}
        onCancelAction={() => {
          setLeaving(null);
          setLeaveError(null);
        }}
      />
    </div>
  );
}

/** *Set a password* — no current one to ask for; step-up stands in for it. */
export function SetPasswordDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => Promise<unknown> }) {
  const t = useTranslations("settings");
  const tAuth = useTranslations("auth");
  const [password, setPassword] = React.useState("");
  const [fieldError, setFieldError] = React.useState<string | undefined>(undefined);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setPassword("");
      setFieldError(undefined);
      setError(null);
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!password) return setFieldError(tAuth("fields.newPasswordRequired"));
    if (password.length < PASSWORD_MIN_LENGTH) return setFieldError(tAuth("fields.passwordTooShort"));
    setBusy(true);
    setError(null);
    const res = await withStepUpAction(() => setFirstPasswordAction(password));
    setBusy(false);
    if (res.status === ActionStatus.SUCCESS) {
      await onDone();
      onClose();
    } else {
      setError(res.errorMessage ?? null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} noValidate className="space-y-4">
          <DialogHeader>
            <DialogTitle>{t("signIn.setPasswordTitle")}</DialogTitle>
            <DialogDescription>{t("signIn.setPasswordLead")}</DialogDescription>
          </DialogHeader>
          <PasswordField id="set-password" label={tAuth("fields.password")} value={password}
                         onChange={(v) => { setPassword(v); setFieldError(undefined); }}
                         error={fieldError} autoComplete="new-password" />
          <PasswordRuleTicks value={password} />
          <FormError message={error} />
          <DialogFooter>
            <DialogCancel onClick={onClose} disabled={busy}>{t("signIn.cancel")}</DialogCancel>
            <Button type="submit" loading={busy}>{t("signIn.setPassword")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
