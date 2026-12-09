"use client";

import { useTranslations } from "next-intl";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { PageGate } from "@/components/auth/PageGate";
import { GoLiveContainer, SubscriptionContainer, useCompanyState } from "@/components/modules/demo";
import { Skeleton } from "@/components/desact/skeleton";

/**
 * Settings → Subscription: the trial while it runs, and going live from the demo or the trial; no payment provider in
 * the MVP — subscriptions are by contract. Behind `SETTINGS.BILLING` MANAGE.
 */
export default function SubscriptionSettingsPage() {
  return (
    <PageGate resource="SETTINGS.BILLING" action="MANAGE">
      <Subscription />
    </PageGate>
  );
}

function Subscription() {
  const t = useTranslations("demo.goLive");
  const state = useCompanyState();
  const status = state.data?.status;
  const inTrial = status === "TRIALING" || status === "READ_ONLY";

  if (state.isLoading) return <Skeleton className="h-64 w-full rounded-card" aria-busy="true" />;

  if (!inTrial) {
    return (
      <div className="space-y-6">
        <SettingsPageHeader title={t("title")} backHref="/settings" />
        <GoLiveContainer />
      </div>
    );
  }

  // Going live stays one scroll below the trial: it is how a trial ends well.
  return (
    <div className="flex flex-col gap-14">
      <SubscriptionContainer />
      <section className="flex max-w-240 flex-col gap-4">
        <h2 className="text-account-section text-primary">{t("title")}</h2>
        <GoLiveContainer />
      </section>
    </div>
  );
}
