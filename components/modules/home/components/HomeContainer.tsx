"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { DashboardSquare01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useAccess } from "@/components/auth/useAccess";
import { useUserSettings } from "@/components/modules/firstRun/hooks";
import { cn } from "@/lib/cn";
import type { HomeHeaderStyle } from "@/models/home";
import { homeRoleOf } from "@/components/modules/home/widgets";
import { homeWidgetsFor, seesReports } from "@/components/modules/home/widgets/report";
import { arrangeHome } from "@/components/modules/home/layout";
import { EditHome } from "@/components/modules/home/edit";
import { WidgetCell, WidgetGrid } from "./WidgetGrid";
import { Greeting, HomeBand, ProfileMenu } from "./HomeHeader";
import { AiBox } from "./AiBox";
import { HomeRequestTimeOffProvider } from "./HomeRequestTimeOff";
import { MyProcessBlock } from "./MyProcessBlock";

/**
 * Home. **No page gate** — `/403` sends a refused reader here, so a gate would loop. Each widget is offered only to a
 * reader who may see it and fails in its own error boundary. A failed settings read leaves the role's default, without
 * Edit home.
 */
export const HomeContainer: React.FC = () => {
  const t = useTranslations("home");
  const { access, loading, unavailable, error, refresh } = useAccess();
  const settings = useUserSettings();
  const [editing, setEditing] = useState(false);
  const [askOpen, setAskOpen] = useState(false);

  const role = homeRoleOf(access);
  const stored = useMemo(() => settings.data?.homeLayout ?? [], [settings.data?.homeLayout]);
  const attendanceTracked = settings.data?.attendanceTracked;
  const available = useMemo(() => homeWidgetsFor(access, stored, { attendanceTracked }), [access, stored, attendanceTracked]);
  const placed = useMemo(() => arrangeHome(available, stored, role), [available, stored, role]);
  // The person's own header, else the company's default from Appearance — the backend has already decided which.
  const header: HomeHeaderStyle = settings.data?.homeHeader === "LIGHT" ? "LIGHT" : "COLOUR";
  const headerDefault: HomeHeaderStyle = settings.data?.homeHeaderDefault === "LIGHT" ? "LIGHT" : "COLOUR";
  const canEdit = !settings.error && !settings.isLoading && !unavailable;
  const openEdit = canEdit ? () => setEditing(true) : undefined;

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
  const ready = !loading && settings.isFetched;
  const retry = () => {
    void refresh();
    void settings.refetch();
  };

  return (
    <HomeRequestTimeOffProvider>
      {/*
        * The band runs edge to edge under the page's own padding; inside it the header and the grid share one
        * container, centred beyond 1200. Narrow (the container under 1000 px): three columns, the AI box under the
        * greeting.
        */}
      <div className="relative -mx-(--page-padding-narrow) -mt-(--page-padding-y) xl:-mx-(--page-padding)">
        <HomeBand style={header} />
        <div className="relative px-(--page-padding-narrow) pt-12 pb-14 xl:px-(--page-padding) xl:pt-14">
        <div className="@container mx-auto flex w-full max-w-[1200px] flex-col">
          <div className="flex justify-end">
            <ProfileMenu style={header} />
          </div>
          <div className="relative mt-7 flex items-end justify-between gap-10 @max-[999px]:flex-col @max-[999px]:items-start @max-[999px]:gap-6">
            <Greeting style={header} faded={askOpen} />
            <AiBox onEditHome={openEdit} onOpenChange={setAskOpen} />
          </div>

          <div className="mt-10">
            {/* The person's own onboarding or offboarding comes first, above every widget. */}
            <MyProcessBlock />
            {unavailable ? (
              // On a card: the band ends behind it.
              <div className="rounded-card border border-divider bg-card">
                <ErrorState error={error} compact onRetry={retry} />
              </div>
            ) : !ready ? (
              <div aria-hidden className="h-[344px]" />
            ) : (
              <WidgetGrid>
                {placed.map(({ widget, size, col, row }) => (
                  <WidgetCell key={widget.id} size={size} col={col} row={row}>
                    <ErrorBoundary>
                      <widget.Component size={size} />
                    </ErrorBoundary>
                  </WidgetCell>
                ))}
              </WidgetGrid>
            )}
          </div>

          {/* Never empty: Waiting on you cannot be removed and is everybody's. */}
          {openEdit && (
            <div className="mt-8 flex justify-end">
              <button
                type="button"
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
