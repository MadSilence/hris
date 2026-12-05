import "@/styles/globals.css";
import React from "react";
import getPublicEnv from "@/app/actions/getPublicEnv";
import { fontVariables } from "@/styles/fonts/fonts";
import AppProviders from "@/components/providers/AppProviders/AppProviders";
import { workspaceAccent } from "@/components/providers/WorkspaceAccent";
import { accentAttributes } from "@/lib/theme/accent";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { LocaleBridge } from "@/components/providers/LocaleBridge";
import { rootMessages } from "@/i18n/AreaMessages";
import { SentryBrowser } from "@/components/providers/SentryBrowser";
import { monitoringConfigFromEnv } from "@/lib/monitoring";

/** A page names itself; the product's name follows (SPEC § 2: "Acme · noddo" inside a workspace). */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("navigation");
  return {
    title: { default: "noddo", template: "%s · noddo" },
    applicationName: "noddo",
    description: t("meta.description"),
  };
}


type AppRootLayoutProps = {
  children: React.ReactNode;
};

/*
 * `data-theme` and the accent sit on <html> together (SPEC § 17). The accent is the workspace's, decided on
 * the server so the first frame already wears it; the dark theme's tokens exist but no switch is offered yet.
 */
const AppRootLayout: React.FC<AppRootLayoutProps> = async ({ children }) => {
  // `locale`: the reader's language (I18N.md § 5) — `lang` tells the browser and assistive tech what it is reading.
  const [env, workspace, locale, messages] = await Promise.all([getPublicEnv(), workspaceAccent(), getLocale(), rootMessages()]);
  const accent = accentAttributes(workspace);

  return (
    <html
      lang={locale}
      data-theme="light"
      data-accent={accent["data-accent"]}
      data-accent-tone={accent["data-accent-tone"]}
      style={accent.style as React.CSSProperties | undefined}
      className={fontVariables}
      suppressHydrationWarning
    >
    <body>
    {/* Errors to Sentry from the browser, with the server's config read now (HARDENING_PLAN 7.10); nothing without a DSN. */}
    <SentryBrowser config={monitoringConfigFromEnv()}/>
    {/* The locale from `i18n/request.ts`; of the catalogue only what the shells read — each area adds its own
        (`i18n/AreaMessages`, HARDENING_PLAN 5.6). */}
    <NextIntlClientProvider messages={messages}>
      <LocaleBridge/>
      <AppProviders env={env}>{children}</AppProviders>
    </NextIntlClientProvider>
    </body>
    </html>
  );
};

export default AppRootLayout;
