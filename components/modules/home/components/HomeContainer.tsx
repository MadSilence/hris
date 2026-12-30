"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { DashboardSquare01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import { useRetryWhatFailed } from "@/components/feedback/useRetryWhatFailed";
import { Button } from "@/components/desact/button";
import { Illustration } from "@/components/illustrations";
import { useAccess } from "@/components/auth/useAccess";
import { useUserSettings } from "@/components/modules/firstRun/hooks";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser";
import { cn } from "@/lib/cn";
import type { HomeHeaderStyle } from "@/models/home";
import { homeRoleOf } from "@/components/modules/home/widgets";
import { homeWidgetsFor, seesReports } from "@/components/modules/home/widgets/report";
import { arrangeHome } from "@/components/modules/home/layout";
import { EditHome } from "@/components/modules/home/edit";
import { WidgetFailedContext } from "./WidgetCard";
import { WidgetCell, WidgetGrid } from "./WidgetGrid";
import { useHomeMoments } from "../hooks/useHomeMoments";
import { WelcomeBack } from "./WelcomeBack";
import { WaveRings } from "@/components/desact/nod";
import { Greeting, HomeBand, ProfileMenu } from "./HomeHeader";
import { AiBox } from "./AiBox";
import { HomeRequestTimeOffProvider } from "./HomeRequestTimeOff";
import { MyProcessBlock } from "./MyProcessBlock";
import { noteHintUsed, useHint } from "@/components/modules/hints";

/**
 * Home. **No page gate** — `/403` sends a refused reader here, so a gate would loop. Each widget is offered only to a
 * reader who may see it and fails in its own error boundary. A failed settings read leaves the role's default, without
 * Edit home.
 */
export const HomeContainer: React.FC = () => {
  const t = useTranslations("home");
  const tCommon = useTranslations("common");
  const { access, loading, unavailable, refresh } = useAccess();
  const retryWhatFailed = useRetryWhatFailed();
  const settings = useUserSettings();
  const [editing, setEditing] = useState(false);
  const [askOpen, setAskOpen] = useState(false);

  const role = homeRoleOf(access);
  const stored = useMemo(() => settings.data?.homeLayout ?? [], [settings.data?.homeLayout]);
  const attendanceTracked = settings.data?.attendanceTracked;
  const { userId } = useCurrentUser();
  const balances = useEmployeeTimeOffBalancesByUser({ userId: userId ?? "" });
  const hasTimeOffPolicy = balances.data ? balances.data.length > 0 : undefined;
  const available = useMemo(
    () => homeWidgetsFor(access, stored, { attendanceTracked, hasTimeOffPolicy }),
    [access, stored, attendanceTracked, hasTimeOffPolicy],
  );
  const placed = useMemo(() => arrangeHome(available, stored, role), [available, stored, role]);
  // Every widget showing its error is one failure, told once. It stays until Try again: the one card takes the
  // widgets, and their errors, off the page.
  const failures = useRef(0);
  const [nothingLoaded, setNothingLoaded] = useState(false);
  const widgetCount = placed.length;
  const widgetFailed = useCallback(() => {
    failures.current += 1;
    if (widgetCount > 1 && failures.current >= widgetCount) setNothingLoaded(true);
    return () => {
      failures.current -= 1;
    };
  }, [widgetCount]);
  // The person's own header, else the company's default from Appearance — the backend has already decided which.
  const header: HomeHeaderStyle = settings.data?.homeHeader === "LIGHT" ? "LIGHT" : "COLOUR";
  const headerDefault: HomeHeaderStyle = settings.data?.homeHeaderDefault === "LIGHT" ? "LIGHT" : "COLOUR";
  const canEdit = !settings.error && !settings.isLoading && !unavailable;
  const openEdit = canEdit
    ? () => {
        noteHintUsed("edit-home");
        setEditing(true);
      }
    : undefined;

  // An arrangement of the person's own means they have been in there.
  const editHint = useHint("edit-home", canEdit && !editing && !loading && stored.length === 0);
  const years = useHomeMoments().data?.yearsToday ?? null;

  if (editing) {
    return (
      <HomeRequestTimeOffProvider>
        <EditHome
          available={available}
          start={placed}
          header={header}
          headerDefault={headerDefault}
          role={role}
          stored={stored}
          reports={seesReports(access)}
          onClose={() => setEditing(false)}
        />
      </HomeRequestTimeOffProvider>
    );
  }

  // `isFetched`, not `isLoading`: a widget that mounts asks for the settings again, and after a failed read that would
  // take the grid down, mount it and ask again for as long as the server is away.
  // The balances decide whether Next time off has a place, so the grid waits for their first answer, not for retries.
  const ready = !loading && settings.isFetched && !(balances.isLoading && balances.failureCount === 0);
  const retry = () => {
    retryWhatFailed();
    void refresh();
    void settings.refetch();
    setNothingLoaded(false);
  };

  return (
    <HomeRequestTimeOffProvider>
      <WelcomeBack />
      {/*
        * The band runs edge to edge under the page's own padding; inside it the header and the grid share one
        * container, centred beyond 1200. Narrow (the container under 1000 px): three columns, the AI box under the
        * greeting.
        */}
      <div className="relative -mx-(--page-padding-narrow) -mt-(--page-padding-y) xl:-mx-(--page-padding)">
        <HomeBand style={header} />
        <div className="relative px-(--page-padding-narrow) pt-12 pb-14 xl:px-(--page-padding) xl:pt-14">
        <div className="@container mx-auto flex w-full max-w-[1200px] flex-col">
          <div className="flex items-center justify-between gap-4">
            {years ? (
              <WaveRings count={7} size="lg" className={header === "COLOUR" ? "on-band-tint" : "text-accent"} />
            ) : (
              <span />
            )}
            <ProfileMenu style={header} />
          </div>
          <div className="relative mt-7 flex items-end justify-between gap-10 @max-[999px]:flex-col @max-[999px]:items-start @max-[999px]:gap-6">
            <Greeting style={header} faded={askOpen} years={years} />
            <AiBox onEditHome={openEdit} onOpenChange={setAskOpen} />
          </div>

          <div className="mt-10">
            {/* The person's own onboarding or offboarding comes first, above every widget. */}
            <ErrorBoundary compact>
              <MyProcessBlock />
            </ErrorBoundary>
            {unavailable || nothingLoaded ? (
              <div
                role="alert"
                className="flex h-[344px] flex-col items-center justify-center gap-2 rounded-widget bg-card p-6 text-center shadow-widget"
              >
                <Illustration scene="something-broke" size="s" keepSmall className="h-20 w-32" />
                <p className="text-section-title text-primary">{t("loadFailed")}</p>
                <p className="text-body text-secondary">{tCommon("errorState.line")}</p>
                <Button type="button" variant="secondary" onClick={retry}>
                  {t("card.tryAgain")}
                </Button>
              </div>
            ) : !ready ? (
              <div aria-hidden className="h-[344px]" />
            ) : (
              <WidgetFailedContext.Provider value={widgetFailed}>
              <WidgetGrid>
                {placed.map(({ widget, size, col, row }) => (
                  <WidgetCell key={widget.id} size={size} col={col} row={row}>
                    <ErrorBoundary compact>
                      <widget.Component size={size} />
                    </ErrorBoundary>
                  </WidgetCell>
                ))}
              </WidgetGrid>
              </WidgetFailedContext.Provider>
            )}
          </div>

          {/* Never empty: Waiting on you cannot be removed and is everybody's. */}
          {openEdit && (
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                {...editHint}
                onClick={openEdit}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-pill border border-accent-muted bg-card px-5 text-card-title font-medium text-primary",
                  "transition-colors hover:border-accent-ring hover:bg-subtle",
                )}
              >
                <Icon icon={DashboardSquare01Icon} size="md" />
                {t("header.editHome")}
              </button>
            </div>
          )}
        </div>
        </div>
      </div>
    </HomeRequestTimeOffProvider>
  );
};
