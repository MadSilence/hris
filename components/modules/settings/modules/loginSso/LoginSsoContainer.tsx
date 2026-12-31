"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { KeyIcon, Login03Icon } from "@hugeicons/core-free-icons";
import { ErrorState } from "@/components/feedback/ErrorState";
import { IdentitySettings } from "@/components/modules/identity/components";
import { useIdentityConnection } from "@/components/modules/identity/hooks";
import { useSecuritySettings } from "@/components/modules/mfa/hooks";
import { SettingsPage, SettingsSheetSkeleton, SettingsTabs } from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";
import { LoginTab } from "./LoginTab";

const PAGE = "/settings/tech/login-and-sso";

/** Settings › Login and SSO: how people log in, and the company's single sign-on, each on a tab with its own address. */
export const LoginSsoContainer: React.FC = () => {
  const t = useTranslations("settings");
  const current = useSearchParams()?.get("tab") === "sso" ? "sso" : "login";
  // Neither tab loses what was typed in it while the other is open; single sign-on is read once it is asked for.
  const [ssoOpened, setSsoOpened] = React.useState(current === "sso");
  if (current === "sso" && !ssoOpened) setSsoOpened(true);
  return (
    <SettingsPage
      title={t("loginSso.title")}
      tabs={
        <SettingsTabs
          label={t("loginSso.tabs.label")}
          current={current}
          tabs={[
            { id: "login", label: t("loginSso.tabs.login"), href: PAGE, icon: Login03Icon },
            { id: "sso", label: t("loginSso.tabs.sso"), href: `${PAGE}?tab=sso`, icon: KeyIcon },
          ]}
        />
      }
    >
      <div className={cn("flex flex-1 flex-col", current !== "login" && "hidden")}><Login /></div>
      {ssoOpened && <div className={cn("flex flex-1 flex-col", current !== "sso" && "hidden")}><IdentitySettings /></div>}
    </SettingsPage>
  );
};

const Login: React.FC = () => {
  const t = useTranslations("settings.hub");
  const settings = useSecuritySettings();
  const connection = useIdentityConnection();
  if (settings.data && connection.data) return <LoginTab settings={settings.data} connection={connection.data} />;
  const failed = settings.error ? settings : connection.error ? connection : null;
  if (failed) {
    return (
      <div className="flex flex-1 flex-col justify-center">
        <ErrorState error={failed.error} title={t("errorTitle")} message={t("errorText")} onRetry={() => void failed.refetch()} />
      </div>
    );
  }
  return <SettingsSheetSkeleton sections={[1, 2, 1]} />;
};
