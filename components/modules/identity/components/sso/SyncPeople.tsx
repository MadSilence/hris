"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Label } from "@/components/desact/label";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { issueScimTokenAction, revokeScimTokenAction } from "@/components/modules/identity/actions";
import { useInvalidateIdentity, useScimTokens } from "@/components/modules/identity/hooks";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDateFormatter } from "@/lib/date";
import { showActionError } from "@/lib/errors/errorToast";
import { explain } from "@/lib/feedback/explainToast";
import { CopyValue } from "./CopyValue";
import { FormButtons } from "./FormButtons";
import { useSaveConnection } from "./useSaveConnection";

/** The provider links and blocks people already here; its tokens are issued and revoked here. */
export const SyncPeople: React.FC<{ c: IdentityConnectionDTO }> = ({ c }) => {
  const formatDisplayDate = useDateFormatter();
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const tokens = useScimTokens(c.scimEnabled);
  const invalidate = useInvalidateIdentity();
  const [issuing, setIssuing] = React.useState(false);
  const [months, setMonths] = React.useState("12");
  const [secret, setSecret] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  // The version goes with the change: a refetch behind it must not make it somebody else's.
  const [changed, setChanged] = React.useState<{ on: boolean; version: number | null } | null>(null);
  const on = changed?.on ?? c.scimEnabled;
  const connection = useSaveConnection();

  const issue = async () => {
    setError(null);
    const res = await issueScimTokenAction(Number(months));
    if (res.status === ActionStatus.SUCCESS && res.data) {
      setSecret(res.data.secret);
      void invalidate();
    } else {
      setError(res.errorMessage ?? null);
    }
  };

  const live = (tokens.data ?? []).filter((token) => !token.revokedAt);

  return (
    <>
      <div className="flex items-start gap-2">
        <Checkbox id="scim-on" className="mt-px" checked={on} onCheckedChange={(v) => setChanged((v === true) === c.scimEnabled ? null : { on: v === true, version: c.version })} />
        <div className="space-y-0.5">
          <Label htmlFor="scim-on" className="font-normal">{t("identity.scim.enable")}</Label>
          <p className="text-hint text-tertiary">{t("identity.scim.description")}</p>
        </div>
      </div>
      {changed && (
        <FormButtons
          onCancel={() => {
            setChanged(null);
            connection.setError(null);
          }}
          onSave={() => void connection.save({ scimEnabled: changed.on, version: changed.version }).then((saved) => saved && setChanged(null))}
          saving={connection.saving}
          error={connection.error}
        />
      )}
      {c.scimEnabled && on && (
        <>
          <CopyValue label={t("identity.scim.baseUrl")} value={c.scimBaseUrl} />
          {/* Shown, never reconciled — the provider never writes a person's email here. */}
          {c.emailDriftCount > 0 && (
            <p className="text-body text-secondary">{t("identity.scim.emailDrift", { count: c.emailDriftCount })}</p>
          )}
          {tokens.isLoading ? (
            <Skeleton className="h-16 w-full" />
          ) : tokens.isError && !tokens.data ? (
            <ErrorState compact error={tokens.error} onRetry={() => void tokens.refetch()} />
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
          <Button type="button" variant="secondary" glyph="add" className="self-start" onClick={() => (live.length >= 2 ? explain(t("identity.scim.twoLive")) : setIssuing(true))}>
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
              <CopyValue label={t("identity.scim.token")} value={secret} />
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
              <div className="flex justify-end gap-2">
                <DialogCancel onClick={() => setIssuing(false)}>{tCommon("actions.cancel")}</DialogCancel>
                <Button type="button" onClick={issue}>{t("identity.scim.issue")}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
