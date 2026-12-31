"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Key01Icon, LaptopIcon, Login03Icon, SecurityCheckIcon, Tick02Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import BackLink from "@/components/layout/BackLink/BackLink";
import PageTitle from "@/components/layout/PageTitle/PageTitle";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { ConnectIdentityProvider, SignInMethodsSection, type ProviderReturn } from "@/components/modules/identity/components";
import { TwoStepSection } from "@/components/modules/mfa/components";
import { MySessionsSection } from "@/components/modules/sessions/components";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useImpersonationContext } from "@/components/providers/ImpersonationProvider";
import { BirthdayPart } from "./BirthdayPart";
import { CalendarPart } from "./CalendarPart";
import { DelegatePart } from "./DelegatePart";
import { LanguageTimePart } from "./LanguageTimePart";
import { NotificationsPart } from "./NotificationsPart";
import { PreferencesPart, SavedProvider, useSavedMark } from "./sheet";
import { YourDataPart } from "./YourDataPart";

type Props = {
  /** What the page was opened with after a round trip to Google or Microsoft. */
  returned: ProviderReturn;
  /** The company's own identity provider, when it has one switched on. */
  sso: { provider: string | null; connected: boolean } | null;
};

/** The quiet word beside the title that answers every change on the sheet. */
const SavedMark: React.FC = () => {
  const t = useTranslations("preferences");
  const { flash } = useSavedMark();
  return (
    <span role="status" className="flex items-center gap-1 text-label font-normal text-tertiary">
      {flash && (
        <>
          <Icon icon={Tick02Icon} size="sm" />
          {flash === "copied" ? t("linkCopied") : t("saved")}
        </>
      )}
    </span>
  );
};

const Loading: React.FC = () => (
  <div className="flex flex-col">
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="grid grid-cols-[260px_minmax(0,1fr)] gap-10 border-b border-divider py-7 last:border-b-0">
        <div className="flex items-center gap-3.5">
          <Skeleton className="size-10 rounded-pill" />
          <Skeleton className="h-5 w-32" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-2/3" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * Everything a person sets about themselves, on one sheet. Nothing here has a Save button: each control saves the
 * moment it changes. Somebody acting as this person sees none of their second step or their browsers,
 * and cannot take their data.
 */
export const PreferencesSheet: React.FC<Props> = ({ returned, sso }) => {
  const t = useTranslations("preferences");
  const settings = useUserSettings();
  const { isImpersonating } = useImpersonationContext();
  const { userId } = useCurrentUser();

  return (
    <SavedProvider>
      <div className="mx-auto flex w-full max-w-[920px] flex-col">
        <BackLink parent={{ href: "/dashboard", label: t("back") }} />
        <div className="mt-2 flex items-baseline gap-3">
          <PageTitle>{t("title")}</PageTitle>
          <SavedMark />
        </div>

        <div className="@container/sheet mt-8 rounded-card border border-divider bg-card px-10 py-2 shadow-popover @max-[760px]/sheet:px-7">
          {settings.isLoading ? (
            <Loading />
          ) : !settings.data ? (
            <div className="py-10">
              <ErrorState
                error={settings.error}
                title={t("loadError")}
                message={t("loadErrorBody")}
                onRetry={() => void settings.refetch()}
              />
            </div>
          ) : (
            <>
              <LanguageTimePart settings={settings.data} />
              <BirthdayPart settings={settings.data} />
              <DelegatePart settings={settings.data} />
              <NotificationsPart settings={settings.data} />
              <CalendarPart settings={settings.data} />
              <PreferencesPart icon={Key01Icon} title={t("parts.login")}>
                <SignInMethodsSection returned={returned} />
              </PreferencesPart>
              {!isImpersonating && (
                <PreferencesPart icon={SecurityCheckIcon} title={t("parts.twoStep")}>
                  <TwoStepSection />
                </PreferencesPart>
              )}
              {sso && (
                <PreferencesPart icon={Login03Icon} title={t("parts.sso")}>
                  <ConnectIdentityProvider provider={sso.provider} connected={sso.connected} />
                </PreferencesPart>
              )}
              {!isImpersonating && (
                <PreferencesPart icon={LaptopIcon} title={t("parts.sessions")}>
                  <MySessionsSection />
                </PreferencesPart>
              )}
              {!isImpersonating && userId && <YourDataPart userId={userId} />}
            </>
          )}
        </div>
      </div>
    </SavedProvider>
  );
};
