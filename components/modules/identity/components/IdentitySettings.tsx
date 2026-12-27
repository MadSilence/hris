"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Copy01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { Skeleton } from "@/components/desact/skeleton";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useDateFormatter } from "@/lib/date";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { explain } from "@/lib/feedback/explainToast";
import { useRoles } from "@/components/modules/settings/modules/roles/hooks/useRoles";
import type { IdentityConnectionDTO, IdpGroupDTO, RecognisedIdentityDTO } from "@/api/modules/identity/dto";
import {
  issueScimTokenAction,
  mapIdpGroupAction,
  recogniseIdentityAddressAction,
  removeIdentityConnectionAction,
  revokeScimTokenAction,
  saveIdentityConnectionAction,
  testIdentityConnectionAction,
} from "@/components/modules/identity/actions";
import { useIdentityConnection, useIdpGroups, useInvalidateIdentity, useScimTokens } from "@/components/modules/identity/hooks";
import { withStepUp, withStepUpAction } from "@/components/modules/mfa/stepUp";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { messageForError } from "@/lib/errors/errorMessages";
import { Illustration } from "@/components/illustrations";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { DatePicker } from "@/components/ui/DatePicker";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";

const MODE_LABEL_KEY = {
  OFF: "identity.mode.off",
  OPTIONAL: "identity.mode.optional",
  REQUIRED: "identity.mode.required",
} as const satisfies Record<IdentityConnectionDTO["ssoMode"], string>;

const MODE_BADGE_KEY = {
  OFF: "identity.mode.badge.off",
  OPTIONAL: "identity.mode.badge.optional",
  REQUIRED: "identity.mode.badge.required",
} as const satisfies Record<IdentityConnectionDTO["ssoMode"], string>;

const CopyField: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const t = useTranslations("settings");
  return (
  <div className="space-y-1">
    <p className="text-hint text-tertiary">{label}</p>
    <div className="flex items-center gap-2">
      <code className="min-w-0 flex-1 truncate rounded-tag bg-subtle px-2 py-1.5 text-hint">{value}</code>
      <Button type="button" variant="secondary" size="icon" aria-label={t("identity.copy", { label })} onClick={() => void navigator.clipboard?.writeText(value)}>
        <Icon icon={Copy01Icon} size="sm" />
      </Button>
    </div>
  </div>
  );
};

/**
 * Settings → Login & SSO → Single Sign-On and Provisioning: the identity
 * provider, the SCIM tokens and the groups it pushed. Behind `SETTINGS.IDENTITY`; every change asks
 * "confirm it is you" and every System Owner is told.
 */
export const IdentitySettings: React.FC = () => {
  const connection = useIdentityConnection();
  if (connection.isLoading) return <Skeleton className="h-64 w-full max-w-2xl" />;
  if (connection.error) return <ErrorState error={connection.error} onRetry={() => void connection.refetch()} />;
  const c = connection.data!;
  return (
    <div className="max-w-2xl space-y-10">
      <ConnectionPanel c={c} />
      {c.configured && <ProvisioningPanel c={c} />}
      {c.configured && c.scimEnabled && <GroupsPanel />}
    </div>
  );
};

/**
 * *Connect Google Workspace* / *Connect Microsoft 365*: company SSO with nothing to
 * register — a System Owner signs in there with an account of the organisation, which pins it; the mode is chosen
 * below, Off until then. Step-up first.
 */
const DomainConnect: React.FC<{ c: IdentityConnectionDTO }> = ({ c }) => {
  const t = useTranslations("settings");
  const { internalApiClient } = useAppDataContext();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const connect = async (provider: "GOOGLE" | "MICROSOFT") => {
    setBusy(provider);
    setError(null);
    try {
      const res = await withStepUp(() => internalApiClient.post<{ redirectUrl: string }>("/auth/provider/person",
        { purpose: "DOMAIN_CONNECT", provider, returnTo: "/settings/tech/login-and-sso" }));
      window.location.assign(res.redirectUrl);
    } catch (e) {
      setError(messageForError(e));
      setBusy(null);
    }
  };

  return (
    <div className="space-y-2 rounded-card border border-divider p-4">
      <p className="text-body text-secondary">{t("identity.domain.hint")}</p>
      <div className="flex flex-wrap gap-2">
        {c.domainProviders.map((p) => (
          <Button key={p} type="button" variant="secondary" size="sm" disabled={busy !== null} onClick={() => connect(p)}>
            {p === "GOOGLE" ? t("identity.domain.connectGoogle") : t("identity.domain.connectMicrosoft")}
          </Button>
        ))}
      </div>
      <FormError message={error} />
    </div>
  );
};

/** Brand and protocol names are not translated. */
const PROVIDER_NAME: Partial<Record<NonNullable<IdentityConnectionDTO["provider"]>, string>> = {
  OKTA: "Okta", // i18n-exempt: brand name
  ENTRA: "Microsoft Entra ID", // i18n-exempt: brand name
};
const PROTOCOL_NAME = { OIDC: "OpenID Connect", SAML: "SAML 2.0" } as const; // i18n-exempt: protocol names
const SECRET_CHECK_KEY = {
  ACCEPTED: "identity.sso.testSecretAccepted",
  REJECTED: "identity.sso.testSecretRejected",
  NOT_CHECKED: "identity.sso.testSecretNotChecked",
} as const;

const ConnectionPanel: React.FC<{ c: IdentityConnectionDTO }> = ({ c }) => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const formatDate = useDateFormatter();
  const invalidate = useInvalidateIdentity();
  const shared = c.clientKind === "SHARED";
  const storedAddress = shared ? "" : c.issuer ?? c.samlMetadataUrl ?? "";
  const [draft, setDraft] = React.useState({
    address: storedAddress,
    buttonName: c.buttonName ?? "",
    clientId: c.clientId ?? "",
    clientSecret: "",
    ssoMode: c.ssoMode,
    ssoSessionHours: c.ssoSessionHours,
    trustIdpMfa: c.trustIdpMfa,
    trustEmail: c.trustEmail,
    secretExpiresAt: c.secretExpiresAt ?? "",
  });
  // What the pasted address or the uploaded file turned out to be; saved only with it, and read again by the server.
  const [read, setRead] = React.useState<{ result: RecognisedIdentityDTO; address?: string; samlMetadataXml?: string } | null>(null);
  const [reading, setReading] = React.useState(false);
  const file = React.useRef<HTMLInputElement>(null);
  const [confirmChange, setConfirmChange] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);
  // The provider, its address and the two trusts are the System Owner's alone; an Admin changes the rest.
  // Nothing is greyed: a locked field reads as it is and, pressed, says whose it is.
  const locked = !c.mayChangeProvider;
  const ownerOnly = () => explain(t("identity.sso.ownerOnly"));
  const lockedText = locked ? { readOnly: true, onClick: ownerOnly } : {};
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const set = <K extends keyof typeof draft>(k: K, v: (typeof draft)[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const protocol = read?.result.protocol ?? (c.configured && !shared ? c.protocol : null);
  const provider = read?.result.provider ?? (c.configured && !shared ? c.provider : null);
  const addressChanged = !read && draft.address.trim() !== storedAddress;

  const recognise = async (body: { address?: string; samlMetadataXml?: string }) => {
    setReading(true);
    setError(null);
    const res = await recogniseIdentityAddressAction(body);
    setReading(false);
    if (res.status === ActionStatus.SUCCESS && res.data) {
      setRead({ result: res.data, ...body });
      return true;
    }
    setRead(null);
    setError(res.errorMessage ?? null);
    return false;
  };

  const upload = async (picked: File | undefined) => {
    if (!picked) return;
    const samlMetadataXml = await picked.text();
    if (await recognise({ samlMetadataXml })) set("address", picked.name);
  };

  const remove = async () => {
    const res = await withStepUpAction(() => removeIdentityConnectionAction());
    setRemoving(false);
    if (res.status === ActionStatus.SUCCESS) {
      void invalidate();
      showSuccess(t("identity.sso.removed"));
    } else {
      showActionError(res);
    }
  };

  const save = async () => {
    // A new address is read first, so what it is — and what saving it undoes — is seen before it is saved.
    if (addressChanged && draft.address.trim()) {
      await recognise({ address: draft.address.trim() });
      return;
    }
    if (read && read.result.linksRemoved > 0 && !confirmChange) {
      setConfirmChange(true);
      return;
    }
    setConfirmChange(false);
    setBusy(true);
    setError(null);
    // A domain through our application has nothing to type: only the mode, the session and the factor rule.
    const body = shared ? {
      ssoMode: draft.ssoMode,
      ssoSessionHours: draft.ssoSessionHours,
      version: c.version,
      ...(c.mayChangeProvider ? { trustIdpMfa: draft.trustIdpMfa } : {}),
    } : {
      ...(c.mayChangeProvider ? { trustEmail: draft.trustEmail, trustIdpMfa: draft.trustIdpMfa } : {}),
      ...(read?.address ? { address: read.address } : {}),
      ...(read?.samlMetadataXml ? { samlMetadataXml: read.samlMetadataXml } : {}),
      ...(provider === "OTHER" ? { buttonName: draft.buttonName } : {}),
      ...(protocol === "OIDC" ? {
        clientId: draft.clientId,
        secretExpiresAt: draft.secretExpiresAt,
        ...(draft.clientSecret ? { clientSecret: draft.clientSecret } : {}),
      } : {}),
      ssoMode: draft.ssoMode,
      ssoSessionHours: draft.ssoSessionHours,
      version: c.version,
    };
    const res = await withStepUpAction(() => saveIdentityConnectionAction(body));
    setBusy(false);
    if (res.status === ActionStatus.SUCCESS) {
      setDraft((d) => ({ ...d, clientSecret: "" }));
      setRead(null);
      void invalidate();
      showSuccess(t("identity.sso.saved"));
    } else {
      setError(res.errorMessage ?? null);
    }
  };

  const test = async () => {
    const res = await testIdentityConnectionAction();
    if (res.status === ActionStatus.SUCCESS && res.data) {
      const secret = res.data.secret ? t(SECRET_CHECK_KEY[res.data.secret]) : null;
      const message = secret ? `${res.data.message} ${secret}` : res.data.message;
      if (res.data.ok) showSuccess(message);
      else showActionError({ errorMessage: message });
      // Test reads the provider again from the stored address.
      void invalidate();
    } else showActionError(res);
  };

  const certificateExpires = read ? read.result.samlCertificateExpiresAt : c.samlCertificateExpiresAt;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-section-title text-primary">{t("identity.sso.title")}</h2>
        <StatusBadge status={c.ssoMode === "OFF" ? "inactive" : "active"} label={t(MODE_BADGE_KEY[c.ssoMode])} />
      </div>
      {locked && <p className="text-hint text-tertiary">{t("identity.sso.ownerOnlyHint")}</p>}
      {c.mayChangeProvider && c.domainProviders.length > 0 && <DomainConnect c={c} />}
      {shared ? (
        <p className="text-body text-primary">
          {c.provider === "GOOGLE_WORKSPACE"
            ? t("identity.domain.connectedGoogle", { domain: c.hostedDomain ?? "" })
            : t("identity.domain.connectedMicrosoft", { tenant: c.tenantId ?? "" })}
        </p>
      ) : (<>
      <div className="space-y-2">
        <Label htmlFor="idp-address">{t("identity.sso.address")}</Label>
        <div className="flex items-center gap-2">
          <Input
            id="idp-address"
            {...lockedText}
            value={draft.address}
            onChange={(e) => { set("address", e.currentTarget.value); setRead(null); }}
          />
          {!locked && (
            <Button type="button" variant="secondary" disabled={reading || !draft.address.trim()} loading={reading}
              onClick={() => void recognise({ address: draft.address.trim() })}>
              {t("identity.sso.read")}
            </Button>
          )}
        </div>
        <p className="text-hint text-tertiary">{t("identity.sso.addressHint")}</p>
        {!locked && (
          <>
            <Button type="button" variant="link" size="sm" onClick={() => file.current?.click()}>
              {t("identity.sso.uploadMetadata")}
            </Button>
            <input
              ref={file}
              type="file"
              accept=".xml,application/xml,text/xml"
              className="hidden"
              tabIndex={-1}
              aria-hidden
              onChange={(e) => { void upload(e.target.files?.[0]); e.currentTarget.value = ""; }}
            />
          </>
        )}
        {protocol && provider && (
          <p className="text-body text-primary">
            {t("identity.sso.recognised", {
              provider: PROVIDER_NAME[provider] ?? t("identity.sso.providerOther"),
              protocol: PROTOCOL_NAME[protocol],
            })}
          </p>
        )}
        {read && read.result.linksRemoved > 0 && (
          <p className="text-hint text-tertiary">{t("identity.sso.changeBody", { count: read.result.linksRemoved })}</p>
        )}
      </div>

      {provider === "OTHER" && (
        <div className="space-y-2 sm:max-w-xs">
          <Label htmlFor="idp-button-name">{t("identity.sso.buttonName")}</Label>
          <Input id="idp-button-name" maxLength={40} value={draft.buttonName} onChange={(e) => set("buttonName", e.currentTarget.value)} />
          <p className="text-hint text-tertiary">{t("identity.sso.buttonNameHint")}</p>
        </div>
      )}

      {protocol === "OIDC" && (
        <div className="space-y-4">
          <CopyField label={t("identity.sso.redirectUri")} value={c.redirectUri} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="idp-client-id">{t("identity.sso.clientId")}</Label>
              <Input id="idp-client-id" value={draft.clientId} onChange={(e) => set("clientId", e.currentTarget.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="idp-client-secret">{t("identity.sso.clientSecret")}</Label>
              <Input
                id="idp-client-secret"
                type="password"
                autoComplete="off"
                value={draft.clientSecret}
                onChange={(e) => set("clientSecret", e.currentTarget.value)}
              />
              <p className="text-hint text-tertiary">{c.clientSecretSet ? t("identity.sso.secretSet") : t("identity.sso.secretNotSet")}</p>
            </div>
          </div>
          <div className="space-y-2 sm:max-w-xs">
            <Label htmlFor="idp-secret-expires">{t("identity.sso.secretExpires")}</Label>
            <DatePicker id="idp-secret-expires" value={draft.secretExpiresAt} onChange={(v) => set("secretExpiresAt", v)} />
            <p className="text-hint text-tertiary">{t("identity.sso.expiresHint")}</p>
          </div>
        </div>
      )}
      {protocol === "SAML" && (
        <div className="space-y-4">
          <CopyField label={t("identity.sso.entityId")} value={c.samlEntityId} />
          <CopyField label={t("identity.sso.acsUrl")} value={c.samlAcsUrl} />
          {certificateExpires && (
            <p className="text-hint text-tertiary">{t("identity.sso.certificateExpires", { date: formatDate(certificateExpires, { style: "medium" }) })}</p>
          )}
        </div>
      )}
      </>)}

      {(shared || protocol) && (<>
      {/* A pinned provider's address is the organisation's own and is trusted anyway; a SAML assertion always is. */}
      {!shared && provider === "OTHER" && protocol === "OIDC" && (
        <div className="flex items-start gap-2">
          <Checkbox id="idp-trust-email" className="mt-px" checked={draft.trustEmail} onCheckedChange={(v) => (locked ? ownerOnly() : set("trustEmail", Boolean(v)))} />
          <div className="space-y-0.5">
            <Label htmlFor="idp-trust-email" className="font-normal">{t("identity.sso.trustEmail")}</Label>
            <p className="text-hint text-tertiary">{t("identity.sso.trustEmailHint")}</p>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2">
        <Checkbox id="idp-trust-mfa" className="mt-px" checked={draft.trustIdpMfa} onCheckedChange={(v) => (locked ? ownerOnly() : set("trustIdpMfa", Boolean(v)))} />
        <div className="space-y-0.5">
          <Label htmlFor="idp-trust-mfa" className="font-normal">{t("identity.sso.trustIdpMfa")}</Label>
          <p className="text-hint text-tertiary">{t("identity.sso.trustIdpMfaHint")}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="idp-mode">{t("identity.sso.title")}</Label>
          <SearchableSelect
            id="idp-mode"
            options={(Object.keys(MODE_LABEL_KEY) as IdentityConnectionDTO["ssoMode"][]).map((m) => ({ value: m, label: t(MODE_LABEL_KEY[m]) }))}
            value={draft.ssoMode}
            onChange={(v) => v && set("ssoMode", v as typeof draft.ssoMode)}
            findLabel={t("identity.sso.findMode")}
            clearable={false}
          />
          {draft.ssoMode === "REQUIRED" && c.ssoMode !== "REQUIRED" && (
            <p className="text-hint text-tertiary">
              {t("identity.sso.requiredWarning")}
            </p>
          )}
          {/* Leaving Required warns first — and the people without a password are mailed a link to set one. */}
          {c.ssoMode === "REQUIRED" && draft.ssoMode !== "REQUIRED" && (
            <p className="text-hint text-tertiary">{t("identity.sso.leavingRequiredWarning")}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="idp-hours">{t("identity.sso.sessionLasts")}</Label>
          <SearchableSelect
            id="idp-hours"
            options={[1, 4, 8, 12, 24].map((h) => ({ value: String(h), label: tCommon("time.hours", { count: h }) }))}
            value={String(draft.ssoSessionHours)}
            onChange={(v) => v && set("ssoSessionHours", Number(v))}
            findLabel={t("identity.sso.findDuration")}
            clearable={false}
          />
        </div>
      </div>
      </>)}

      <FormError message={error} />
      <div className="flex gap-2">
        <Button type="button" onClick={save} disabled={busy || reading} loading={busy} loadingLabel={tCommon("actions.saving")}>{tCommon("actions.save")}</Button>
        {c.configured && !shared && <Button type="button" variant="secondary" onClick={test}>{t("identity.sso.test")}</Button>}
        {c.configured && c.mayChangeProvider && (
          <Button type="button" variant="secondary" onClick={() => setRemoving(true)}>{t("identity.sso.remove")}</Button>
        )}
      </div>
      {c.configured && <CopyField label={t("identity.sso.tileUrl")} value={c.tileUrl} />}
      <ConfirmActionModal
        isOpen={confirmChange}
        title={t("identity.sso.changeTitle")}
        description={t("identity.sso.changeBody", { count: read?.result.linksRemoved ?? 0 })}
        confirmLabel={t("identity.sso.changeConfirm")}
        destructive
        onConfirmAction={save}
        onCancelAction={() => setConfirmChange(false)}
      />
      <ConfirmActionModal
        isOpen={removing}
        title={t("identity.sso.removeTitle")}
        description={t("identity.sso.removeBody", { count: c.linkedCount, required: c.ssoMode === "REQUIRED" ? "yes" : "no" })}
        confirmLabel={t("identity.sso.remove")}
        destructive
        onConfirmAction={remove}
        onCancelAction={() => setRemoving(false)}
      />
    </section>
  );
};

const ProvisioningPanel: React.FC<{ c: IdentityConnectionDTO }> = ({ c }) => {
  const formatDisplayDate = useDateFormatter();
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const tokens = useScimTokens(c.scimEnabled);
  const invalidate = useInvalidateIdentity();
  const [issuing, setIssuing] = React.useState(false);
  const [months, setMonths] = React.useState("12");
  const [secret, setSecret] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const toggle = async (on: boolean) => {
    const res = await withStepUpAction(() => saveIdentityConnectionAction({ scimEnabled: on, version: c.version }));
    if (res.status === ActionStatus.ERROR) showActionError(res);
    void invalidate();
  };

  const issue = async () => {
    setError(null);
    const res = await withStepUpAction(() => issueScimTokenAction(Number(months)));
    if (res.status === ActionStatus.SUCCESS && res.data) {
      setSecret(res.data.secret);
      void invalidate();
    } else {
      setError(res.errorMessage ?? null);
    }
  };

  const live = (tokens.data ?? []).filter((token) => !token.revokedAt);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-section-title text-primary">{t("identity.scim.title")}</h2>
        <div className="flex items-center gap-2">
          <Checkbox id="scim-on" checked={c.scimEnabled} onCheckedChange={(v) => void toggle(Boolean(v))} />
          <Label htmlFor="scim-on">{t("identity.scim.enable")}</Label>
        </div>
      </div>
      <p className="text-body text-tertiary">
        {t("identity.scim.description")}
      </p>
      {c.scimEnabled && (
        <>
          <CopyField label={t("identity.scim.baseUrl")} value={c.scimBaseUrl} />
          {/* Shown, never reconciled — the provider never writes a person's email here. */}
          {c.emailDriftCount > 0 && (
            <p className="text-body text-secondary">{t("identity.scim.emailDrift", { count: c.emailDriftCount })}</p>
          )}
          {tokens.isLoading ? (
            <Skeleton className="h-16 w-full" />
          ) : (
            <ul className="divide-y divide-divider rounded-control border border-divider">
              {(tokens.data ?? []).length === 0 && <li className="px-4 py-3 text-body text-tertiary">{t("identity.scim.noTokens")}</li>}
              {(tokens.data ?? []).map((token) => (
                <li key={token.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <code className="text-body">{token.publicId}</code>
                      {token.revokedAt ? (
                        <StatusBadge status="archived" label={t("identity.scim.revoked")} />
                      ) : (
                        <StatusBadge status="active" label={t("identity.scim.live")} />
                      )}
                    </div>
                    <p className="text-hint text-tertiary">
                      {[
                        t("identity.scim.issued", { date: formatDisplayDate(token.createdAt, { style: "medium" }) }),
                        token.expiresAt
                          ? t("identity.scim.expires", { date: formatDisplayDate(token.expiresAt, { style: "medium" }) })
                          : t("identity.scim.noExpiry"),
                        token.lastUsedAt
                          ? t("identity.scim.lastUsed", { date: formatDisplayDate(token.lastUsedAt, { style: "medium" }) })
                          : t("identity.scim.neverUsed"),
                        ...(token.failureCount > 0 ? [t("identity.scim.failedCalls", { count: token.failureCount })] : []),
                      ].join(" · ")}
                    </p>
                  </div>
                  {!token.revokedAt && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={async () => {
                        const res = await revokeScimTokenAction(token.id);
                        if (res.status === ActionStatus.ERROR) showActionError(res);
                        void invalidate();
                      }}
                    >
                      {t("identity.scim.revoke")}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {/* Two live at once is the most there can be: pressed then, it says so. */}
          <Button type="button" variant="secondary" onClick={() => (live.length >= 2 ? explain(t("identity.scim.twoLive")) : setIssuing(true))}>
            {t("identity.scim.issueToken")}
          </Button>
        </>
      )}

      <Dialog open={issuing} onOpenChange={(o) => { if (!o) { setIssuing(false); setSecret(null); setError(null); } }}>
        <DialogContent
          className="sm:max-w-lg"
          // The first field is a dropdown: focused by the window itself, it would open over the form.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>{secret ? t("identity.scim.copyNow") : t("identity.scim.issueTitle")}</DialogTitle>
            <DialogDescription>
              {secret ? t("identity.scim.shownOnce") : t("identity.scim.twoAtOnce")}
            </DialogDescription>
          </DialogHeader>
          {secret ? (
            <div className="space-y-3">
              <CopyField label={t("identity.scim.token")} value={secret} />
              <Button type="button" className="w-full" onClick={() => { setIssuing(false); setSecret(null); }}>{tCommon("actions.done")}</Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Label htmlFor="scim-expiry">{t("identity.scim.expiry")}</Label>
              <SearchableSelect
                id="scim-expiry"
                options={[
                  { value: "6", label: t("identity.scim.inMonths", { count: 6 }) },
                  { value: "12", label: t("identity.scim.inMonths", { count: 12 }) },
                  { value: "0", label: t("identity.scim.never") },
                ]}
                value={months}
                onChange={(v) => v && setMonths(v)}
                findLabel={t("identity.scim.findExpiry")}
                clearable={false}
              />
              <FormError message={error} />
              <Button type="button" className="w-full" onClick={issue}>{t("identity.scim.issue")}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

const GroupsPanel: React.FC = () => {
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const groups = useIdpGroups();
  const roles = useRoles();
  const invalidate = useInvalidateIdentity();
  const [editing, setEditing] = React.useState<IdpGroupDTO | null>(null);
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const mappable = (roles.data ?? []).filter((r) => !r.systemOwner && !r.isDefault && !r.isAdmin && !r.archived);

  const open = (g: IdpGroupDTO) => {
    setEditing(g);
    setPicked(new Set(g.roles.map((r) => r.id)));
    setError(null);
  };

  const save = async (): Promise<boolean> => {
    if (!editing) return false;
    setBusy(true);
    const res = await withStepUpAction(() => mapIdpGroupAction(editing.id, [...picked], editing.version));
    setBusy(false);
    if (res.status === ActionStatus.SUCCESS) {
      setEditing(null);
      void invalidate();
      return true;
    }
    setError(res.errorMessage ?? null);
    return false;
  };

  const opened = editing ? editing.roles.map((r) => r.id).sort().join(",") : "";
  const discard = useConfirmDiscard({
    dirty: editing !== null && [...picked].sort().join(",") !== opened,
    busy,
    onClose: () => setEditing(null),
    onSave: save,
    changes: editing
      ? new Set([...picked, ...editing.roles.map((r) => r.id)]).size - editing.roles.filter((r) => picked.has(r.id)).length
      : 0,
  });

  return (
    <section className="space-y-4">
      <h2 className="text-section-title text-primary">{t("identity.groups.title")}</h2>
      <p className="text-body text-tertiary">
        {t("identity.groups.description")}
      </p>
      {groups.isLoading ? (
        <Skeleton className="h-16 w-full" />
      ) : groups.error ? (
        <ErrorState error={groups.error} />
      ) : (groups.data ?? []).length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <Illustration scene="job-families" />
          <p className="text-body text-tertiary">{t("identity.groups.empty")}</p>
        </div>
      ) : (
        <ul className="divide-y divide-divider rounded-control border border-divider">
          {(groups.data ?? []).map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <div className="min-w-0">
                <p className="text-body font-medium">{g.displayName}</p>
                <p className="text-hint text-tertiary">
                  {[
                    t("identity.groups.members", { count: g.memberCount }),
                    g.roles.length ? g.roles.map((r) => r.name).join(", ") : t("identity.groups.noRoles"),
                    ...(g.roles.some((r) => r.grantsAdministration) ? [t("identity.groups.grantsAdministration")] : []),
                  ].join(" · ")}
                </p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => open(g)}>{t("identity.groups.roles")}</Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== null} onOpenChange={(o) => !o && discard.requestClose()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("identity.groups.dialogTitle", { name: editing?.displayName ?? "" })}</DialogTitle>
            <DialogDescription>
              {t("identity.groups.dialogDescription")}
            </DialogDescription>
          </DialogHeader>
          <ul className="max-h-72 space-y-2 overflow-y-auto">
            {mappable.map((r) => (
              <li key={r.id} className="flex items-center gap-2">
                <Checkbox
                  id={`map-${r.id}`}
                  checked={picked.has(r.id)}
                  onCheckedChange={(v) =>
                    setPicked((s) => {
                      const n = new Set(s);
                      if (v) n.add(r.id);
                      else n.delete(r.id);
                      return n;
                    })
                  }
                />
                <Label htmlFor={`map-${r.id}`} className="font-normal">{r.name}</Label>
              </li>
            ))}
          </ul>
          <p className="text-hint text-tertiary">{t("identity.groups.neverGiven")}</p>
          <FormError message={error} />
          <div className="flex justify-end gap-2">
            <DialogCancel onClick={discard.requestClose} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="button" onClick={() => void save()} disabled={busy} loading={busy} loadingLabel={tCommon("actions.saving")}>{tCommon("actions.save")}</Button>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...discard.confirmProps} />
    </section>
  );
};
