"use client";

import { useTranslations } from "next-intl";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { PageGate } from "@/components/auth/PageGate";
import { GoLiveContainer } from "@/components/modules/demo";

/**
 * Settings → Subscription: today, going live from the demo or the trial; no payment provider in the
 * MVP — subscriptions are by contract. Behind `SETTINGS.BILLING` MANAGE.
 */
export default function SubscriptionSettingsPage() {
  const t = useTranslations("demo.goLive");
  return (
    <PageGate resource="SETTINGS.BILLING" action="MANAGE">
      <div className="space-y-6">
        <SettingsPageHeader title={t("title")} backHref="/settings" />
        <GoLiveContainer />
      </div>
    </PageGate>
  );
}
