"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import type { IdentityConnectionDTO, RecognisedIdentityDTO } from "@/api/modules/identity/dto";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { recogniseIdentityAddressAction } from "@/components/modules/identity/actions";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { DatePicker } from "@/components/ui/DatePicker";
import { SettingsField } from "@/components/ui/SettingsSheet";
import { useDateFormatter } from "@/lib/date";
import { explain } from "@/lib/feedback/explainToast";
import { CopyValue } from "./CopyValue";
import { FormButtons } from "./FormButtons";
import { PROTOCOL_NAME, ProviderLogo, useProviderNames } from "./provider";
import { useSaveConnection } from "./useSaveConnection";

/**
 * The company's own provider: one address says which it is and the protocol, then what to copy there and paste here.
 * The same form connects one and changes the one connected.
 */
export const ConnectionForm: React.FC<{ c: IdentityConnectionDTO; onClose: () => void }> = ({ c, onClose }) => {
  const t = useTranslations("settings");
  const formatDate = useDateFormatter();
  const nameOf = useProviderNames();
  const { save: saveConnection, saving, error, setError } = useSaveConnection();
  const storedAddress = c.issuer ?? c.samlMetadataUrl ?? "";
  // Taken as the form opens: a refetch behind it must not make the change somebody else's.
  const [version] = React.useState(c.version);
  const [draft, setDraft] = React.useState({
    address: storedAddress,
    buttonName: c.buttonName ?? "",
    clientId: c.clientId ?? "",
    clientSecret: "",
    secretExpiresAt: c.secretExpiresAt ?? "",
  });
  const set = (part: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...part }));
  // What the address or the file turned out to be; saved only with it, and read again by the server.
  const [read, setRead] = React.useState<{ result: RecognisedIdentityDTO; address?: string; samlMetadataXml?: string } | null>(null);
  const [reading, setReading] = React.useState(false);
  const [confirmChange, setConfirmChange] = React.useState(false);
  const file = React.useRef<HTMLInputElement>(null);
  // The provider and its address are the System owner's alone; pressed by somebody else, the field says whose it is.
  const locked = !c.mayChangeProvider;

  const protocol = read?.result.protocol ?? (c.configured ? c.protocol : null);
  const provider = read?.result.provider ?? (c.configured ? c.provider : null);
  const address = draft.address.trim();
  const addressChanged = !read && address !== storedAddress;
  const recognised = protocol && provider && !addressChanged;
  const paste = { provider: nameOf(provider, draft.buttonName).short };
  const certificateExpires = read ? read.result.samlCertificateExpiresAt : c.samlCertificateExpiresAt;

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
    if (await recognise({ samlMetadataXml: await picked.text() })) set({ address: picked.name });
  };

  const save = async () => {
    // A new address is read first, so what it is — and what saving it undoes — is seen before it is saved.
    if (addressChanged && address) {
      await recognise({ address });
      return;
    }
    if (read && read.result.linksRemoved > 0 && !confirmChange) {
      setConfirmChange(true);
      return;
    }
    setConfirmChange(false);
    const saved = await saveConnection({
      ...(read?.address ? { address: read.address } : {}),
      ...(read?.samlMetadataXml ? { samlMetadataXml: read.samlMetadataXml } : {}),
      ...(read && provider === "OTHER" ? { buttonName: draft.buttonName } : {}),
      ...(protocol === "OIDC"
        ? {
            clientId: draft.clientId,
            secretExpiresAt: draft.secretExpiresAt,
            ...(draft.clientSecret ? { clientSecret: draft.clientSecret } : {}),
          }
        : {}),
      version,
    });
    if (saved) onClose();
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <label htmlFor="idp-address" className="text-label text-primary">{t("identity.sso.address")}</label>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            {recognised && (
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                <ProviderLogo provider={provider} size={16} />
              </span>
            )}
            <Input
              id="idp-address"
              className={recognised ? "pl-11" : undefined}
              placeholder={t("identity.sso.addressPlaceholder")}
              {...(locked ? { readOnly: true, onClick: () => explain(t("identity.sso.ownerOnly")) } : {})}
              value={draft.address}
              onChange={(e) => {
                set({ address: e.currentTarget.value });
                setRead(null);
              }}
            />
          </div>
          {!locked && (
            <Button
              type="button"
              variant="secondary"
              disabled={!address}
              loading={reading}
              onClick={() => void recognise({ address })}
            >
              {t("identity.sso.read")}
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {recognised ? (
            <p className="flex items-center gap-1.5 text-label font-normal text-secondary">
              <Icon icon={CheckmarkCircle02Icon} size="sm" className="text-success" />
              {t("identity.sso.recognised", { provider: nameOf(provider, draft.buttonName).full, protocol: PROTOCOL_NAME[protocol] })}
            </p>
          ) : (
            <p className="text-hint text-tertiary">{t("identity.sso.addressHint")}</p>
          )}
          {/* A SAML file is uploaded again when the provider changes its certificate. */}
          {!locked && (!recognised || protocol === "SAML") && (
            <>
              <button
                type="button"
                onClick={() => file.current?.click()}
                className="cursor-pointer rounded-control text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus"
              >
                {t("identity.sso.uploadMetadata")}
              </button>
              <input
                ref={file}
                type="file"
                accept=".xml,application/xml,text/xml"
                className="hidden"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => {
                  void upload(e.target.files?.[0]);
                  e.currentTarget.value = "";
                }}
              />
            </>
          )}
        </div>
        {read && read.result.linksRemoved > 0 && (
          <p className="text-hint text-tertiary">{t("identity.sso.changeBody", { count: read.result.linksRemoved })}</p>
        )}
      </div>

      {read && provider === "OTHER" && (
        <SettingsField label={t("identity.sso.buttonName")} htmlFor="idp-new-button-name" hint={t("identity.sso.buttonNameHint")}>
          <Input id="idp-new-button-name" maxLength={40} value={draft.buttonName} onChange={(e) => set({ buttonName: e.currentTarget.value })} />
        </SettingsField>
      )}

      {protocol === "OIDC" && (
        <>
          <CopyValue label={t("identity.sso.redirectUri", paste)} value={c.redirectUri} />
          <div className="grid gap-4 sm:grid-cols-2">
            <SettingsField label={t("identity.sso.clientId")} htmlFor="idp-client-id">
              <Input id="idp-client-id" value={draft.clientId} onChange={(e) => set({ clientId: e.currentTarget.value })} />
            </SettingsField>
            <SettingsField
              label={t("identity.sso.clientSecret")}
              htmlFor="idp-client-secret"
              hint={c.clientSecretSet ? t("identity.sso.secretSet") : t("identity.sso.secretNotSet")}
            >
              <Input
                id="idp-client-secret"
                type="password"
                autoComplete="off"
                placeholder={c.clientSecretSet ? "••••••••••••••••" : undefined}
                value={draft.clientSecret}
                onChange={(e) => set({ clientSecret: e.currentTarget.value })}
              />
            </SettingsField>
          </div>
          <SettingsField label={t("identity.sso.secretExpires")} htmlFor="idp-secret-expires" hint={t("identity.sso.expiresHint")}>
            <DatePicker id="idp-secret-expires" value={draft.secretExpiresAt} onChange={(v) => set({ secretExpiresAt: v })} />
          </SettingsField>
        </>
      )}
      {protocol === "SAML" && (
        <>
          <CopyValue label={t("identity.sso.entityId", paste)} value={c.samlEntityId} />
          <CopyValue label={t("identity.sso.acsUrl", paste)} value={c.samlAcsUrl} />
          {certificateExpires && (
            <p className="text-hint text-tertiary">
              {t("identity.sso.certificateExpires", { date: formatDate(certificateExpires, { style: "medium" }) })}
            </p>
          )}
        </>
      )}

      {protocol ? <FormButtons onCancel={onClose} onSave={() => void save()} saving={saving} error={error} /> : <FormError message={error} />}

      <ConfirmActionModal
        isOpen={confirmChange}
        title={t("identity.sso.changeTitle")}
        description={t("identity.sso.changeBody", { count: read?.result.linksRemoved ?? 0 })}
        confirmLabel={t("identity.sso.changeConfirm")}
        destructive
        onConfirmAction={save}
        onCancelAction={() => setConfirmChange(false)}
      />
    </div>
  );
};
