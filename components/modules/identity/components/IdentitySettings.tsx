"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link04Icon, Login03Icon, SquareLock02Icon, UserGroupIcon, UserSwitchIcon } from "@hugeicons/core-free-icons";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";
import { useIdentityConnection, useIdpGroups, useScimTokens } from "@/components/modules/identity/hooks";
import { ErrorState } from "@/components/feedback/ErrorState";
import { SettingsSheet, SettingsSheetSkeleton } from "@/components/ui/SettingsSheet";
import { useDateFormatter } from "@/lib/date";
import { ConnectCards } from "./sso/ConnectCards";
import { ConnectionForm } from "./sso/ConnectionForm";
import { FoldedRow } from "./sso/FoldedRow";
import { GroupRoles } from "./sso/GroupRoles";
import { LoginPageForm } from "./sso/LoginPageForm";
import { PROTOCOL_NAME, useProviderNames } from "./sso/provider";
import { ProviderHeader } from "./sso/ProviderHeader";
import { SyncPeople } from "./sso/SyncPeople";
import { TrustForm } from "./sso/TrustForm";
import { WhoLogsIn } from "./sso/WhoLogsIn";

/** The Single sign-on tab: the providers to connect, or the connected one with its technical parts folded into rows. */
export const IdentitySettings: React.FC = () => {
  const t = useTranslations("settings.hub");
  const connection = useIdentityConnection();
  if (connection.data) return connection.data.configured ? <Connected c={connection.data} /> : <ConnectCards c={connection.data} />;
  if (connection.error) {
    return (
      <div className="flex flex-1 flex-col justify-center">
        <ErrorState error={connection.error} title={t("errorTitle")} message={t("errorText")} onRetry={() => void connection.refetch()} />
      </div>
    );
  }
  return <SettingsSheetSkeleton sections={[1, 1]} />;
};

type Row = "connection" | "loginPage" | "trust" | "sync" | "groups";

const Connected: React.FC<{ c: IdentityConnectionDTO }> = ({ c }) => {
  const t = useTranslations("settings");
  const formatDate = useDateFormatter();
  const provider = useProviderNames()(c.provider, c.buttonName).short;
  const tokens = useScimTokens(c.scimEnabled);
  const groups = useIdpGroups(c.scimEnabled);
  const [open, setOpen] = React.useState<Row | null>(null);
  const close = () => setOpen(null);
  const row = (id: Row) => ({ open: open === id, onToggle: () => setOpen((now) => (now === id ? null : id)) });

  const protocol = PROTOCOL_NAME[c.protocol];
  const expires = c.protocol === "OIDC" ? c.secretExpiresAt : c.samlCertificateExpiresAt;
  const expiresOn = expires && { protocol, date: formatDate(expires, { style: "medium" }) };
  const live = tokens.data?.filter((token) => !token.revokedAt).length;

  return (
    <SettingsSheet>
      <ProviderHeader c={c} />
      <WhoLogsIn c={c} />
      {/* Google and Microsoft connect through our own application: there is nothing of theirs to type. */}
      {c.clientKind === "OWN" && (
        <FoldedRow
          icon={Link04Icon}
          title={t("identity.rows.connection")}
          line={
            expiresOn
              ? t(c.protocol === "OIDC" ? "identity.rows.secretExpires" : "identity.rows.certificateExpires", expiresOn)
              : protocol
          }
          {...row("connection")}
        >
          <ConnectionForm c={c} onClose={close} />
        </FoldedRow>
      )}
      <FoldedRow
        icon={Login03Icon}
        title={t("identity.rows.loginPage")}
        line={t("identity.rows.loginPageLine", { provider, hours: c.ssoSessionHours })}
        {...row("loginPage")}
      >
        <LoginPageForm c={c} onClose={close} />
      </FoldedRow>
      <FoldedRow
        icon={SquareLock02Icon}
        title={t("identity.rows.trust")}
        line={[
          c.trustIdpMfa ? t("identity.rows.trustOn", { provider }) : t("identity.rows.trustOff"),
          ...(c.trustEmail ? [t("identity.rows.trustEmail")] : []),
        ].join(" · ")}
        {...row("trust")}
      >
        <TrustForm c={c} onClose={close} />
      </FoldedRow>
      <FoldedRow
        icon={UserSwitchIcon}
        title={t("identity.rows.sync")}
        line={
          c.scimEnabled
            ? live === undefined
              ? undefined
              : [
                  t("identity.rows.syncOn", { tokens: live }),
                  ...(c.emailDriftCount > 0 ? [t("identity.rows.drift", { count: c.emailDriftCount })] : []),
                ].join(" · ")
            : t("identity.rows.syncOff")
        }
        {...row("sync")}
      >
        <SyncPeople c={c} />
      </FoldedRow>
      {c.scimEnabled && (
        <FoldedRow
          icon={UserGroupIcon}
          title={t("identity.rows.groups")}
          line={groups.data && t("identity.rows.groupsLine", { count: groups.data.length, provider })}
          {...row("groups")}
        >
          <GroupRoles />
        </FoldedRow>
      )}
    </SettingsSheet>
  );
};
