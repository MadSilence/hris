"use client";

import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { PageDescription } from "@/components/ui/PageDescription/PageDescription";
import { SecuritySettingsForm } from "@/components/modules/mfa/components";
import { IdentitySettings } from "@/components/modules/identity/components";
import { PageGate } from "@/components/auth/PageGate";
import { useTranslations } from "next-intl";

/**
 * Login & SSO: sign-in security — two-step sign-in, remembered devices, the idle timeout — single sign-on and
 * provisioning, all behind one right of its own.
 */
export default function LoginSsoSettingsPage() {
  const t = useTranslations("settings");
  const tNav = useTranslations("navigation");
  return (
    <PageGate resource="SETTINGS.IDENTITY" action="MANAGE">
      <div className="flex flex-col gap-6">
        <SettingsPageHeader title={tNav("settingsMenu.items.loginSso")} backHref="/settings" />
        <PageDescription>{t("loginSso.description")}</PageDescription>
        <section className="space-y-4">
          <h2 className="text-section-title text-primary">{t("loginSso.signInSecurity")}</h2>
          <SecuritySettingsForm />
        </section>
        <IdentitySettings />
      </div>
    </PageGate>
  );
}
