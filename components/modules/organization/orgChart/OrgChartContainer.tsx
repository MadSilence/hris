"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowDown01Icon,
  Building03Icon,
  Download04Icon,
  Image02Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { Icon } from "@/components/desact/icon";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useAppFrame } from "@/components/layout/AppFrame/AppFrameContext";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { CanvasLabelTip } from "@/components/ui/Canvas";
import { OrganizationFrame } from "@/components/modules/organization/components/OrganizationFrame";
import { AddPersonModal } from "@/components/modules/organization/components/AddPerson";
import { showError } from "@/lib/errors/errorToast";
import { saveBlob } from "@/lib/saveBlob";
import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";

import {
  ChartSkeleton,
  OrgChartCanvas,
  useChartCanvas,
  useChartPlace,
} from "@/components/modules/organization/orgChart/canvas";
import { PersonCard } from "@/components/modules/organization/orgChart/components/PersonCard";
import { useOrgChart } from "@/components/modules/organization/orgChart/hooks/useOrgChart";
import { overlaps } from "@/components/modules/organization/orgChart/utils/chartFit";
import { drawChartImage } from "@/components/modules/organization/orgChart/utils/chartImage";
import {
  CHART_VIEW_PARAM,
  chartViewHref,
  parseChartView,
  type ChartBy,
} from "@/components/modules/organization/orgChart/utils/chartView";
import { useDepartmentsChart, usePeopleChart } from "@/components/modules/organization/orgChart/views";

/** A skeleton only for a wait the reader would notice. */
const SKELETON_DELAY_MS = 300;

export default function OrgChartContainer() {
  useAppFrame("full");
  const t = useTranslations("organization");
  const { userId: meId } = useCurrentUser();
  const { company } = useCompanyData();
  const [addPersonOpen, setAddPersonOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const chartBy = parseChartView(searchParams.get(CHART_VIEW_PARAM));
  const setChartBy = useCallback(
    (next: ChartBy) => router.replace(chartViewHref(pathname, searchParams, next), { scroll: false }),
    [router, pathname, searchParams],
  );

  const { data: users, isLoading, error, refetch } = useOrgChart();
  const place = useChartPlace();
  // Both are always called, as hooks are; the one off screen reads nothing of its own.
  const byDepartments = chartBy === "departments";
  const people = usePeopleChart({ users, meId, place, isShown: !byDepartments });
  const { content: departments, units } = useDepartmentsChart({ users, meId, place, isShown: byDepartments });
  const content = byDepartments ? departments : people;

  const ready = Boolean(users) && (!byDepartments || Boolean(units.data));
  const canvas = useChartCanvas(content, place, ready);

  const download = async () => {
    const { layout, view, accentPath } = canvas;
    try {
      const cards = [...layout.boxes].flatMap(([id, box]) => {
        const words = overlaps(box, view.visible) ? content.imageCard(id) : null;
        return words ? [{ box, ...words, accent: id === place.pickedId }] : [];
      });
      const blob = await drawChartImage({
        area: view.visible,
        zoom: view.view.k,
        cards,
        connectors: layout.connectors.map((c) => ({
          d: c.d,
          accent: accentPath.has(c.from) && accentPath.has(c.to),
        })),
        group: layout.group,
        groupLabel: layout.group
          ? t("orgChart.noManagerGroup", { count: layout.group.count })
          : null,
      });
      if (!blob) return showError(new Error(t("orgChart.download.failed")));
      saveBlob(blob, `${company?.name ? `${company.name} · ` : ""}${t("orgChart.canvas")}.png`);
    } catch (e) {
      showError(e);
    }
  };

  const [slow, setSlow] = useState(false);
  const waiting = isLoading || (byDepartments && units.isLoading);
  useEffect(() => {
    if (!waiting) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), SKELETON_DELAY_MS);
    return () => clearTimeout(timer);
  }, [waiting]);

  // A failed refresh keeps the chart that is drawn.
  const failure = (!users && error) || (byDepartments && !units.data && units.error) || null;
  const onlyYou = !byDepartments && users !== undefined && users.length <= 1;

  const addPerson = (
    <PermissionGate resource="PEOPLE.PROFILE" action="MANAGE" scope="COMPANY">
      <Button glyph="add" type="button" onClick={() => setAddPersonOpen(true)}>
        {t("addPerson.title")}
      </Button>
    </PermissionGate>
  );

  const actions = (
    <>
      {ready && !onlyYou ? (
        <DropdownMenu>
          <CanvasLabelTip label={t("orgChart.download.button")} side="bottom">
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                aria-label={t("orgChart.download.button")}
              >
                <Icon icon={Download04Icon} size="sm" />
              </Button>
            </DropdownMenuTrigger>
          </CanvasLabelTip>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel>{t("orgChart.download.label")}</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => void download()}>
              <Icon icon={Image02Icon} size="sm" />
              {t("orgChart.download.png")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {addPerson}
    </>
  );

  let instead: React.ReactNode = null;
  if (failure) {
    instead = (
      <div className="absolute inset-0 z-10 flex items-center justify-center">
        <ErrorState
          error={failure}
          title={t("orgChart.errorTitle")}
          message={t("states.errorHint")}
          onRetry={() => {
            if (!users) void refetch();
            if (units.error) void units.refetch();
          }}
        />
      </div>
    );
  } else if (waiting) {
    instead = slow ? <ChartSkeleton label={t("orgChart.loading")} /> : null;
  } else if (onlyYou) {
    instead = <OnlyYou me={users?.find((u) => u.id === meId)} action={addPerson} />;
  }

  return (
    <OrganizationFrame bleed actions={actions}>
      <OrgChartCanvas
        content={content}
        place={place}
        canvas={canvas}
        drawn={!failure && !waiting && !onlyYou}
        instead={instead}
        hasTools={!failure && !onlyYou}
        waiting={waiting}
        chooser={
          <ChoiceMenu<ChartBy>
            label={t("orgChart.chartBy.label")}
            align="start"
            value={chartBy}
            onChange={(v) => {
              setChartBy(v);
              place.pick(null);
            }}
            options={[
              { value: "people", label: t("orgChart.chartBy.people") },
              { value: "departments", label: t("orgChart.chartBy.departments") },
            ]}
            trigger={
              <button
                type="button"
                data-canvas-control
                className="flex h-10 items-center gap-2 rounded-canvas-tool border border-divider bg-card px-3 text-body font-medium text-primary shadow-raised hover:bg-subtle"
              >
                <Icon icon={byDepartments ? Building03Icon : UserGroupIcon} size="sm" className="text-secondary" />
                {t(`orgChart.chartBy.${chartBy}`)}
                <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5 text-tertiary" />
              </button>
            }
          />
        }
      />
      <AddPersonModal open={addPersonOpen} onCloseAction={() => setAddPersonOpen(false)} />
    </OrganizationFrame>
  );
}

/** A company of one: the reader's card and the way to add people. */
function OnlyYou({ me, action }: { me: OrgChartUser | undefined; action: React.ReactNode }) {
  const t = useTranslations("organization");
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6">
      {me ? (
        <div className="w-60">
          <PersonCard user={me} isYou look="default" grip={false} />
        </div>
      ) : null}
      <div className="flex max-w-90 flex-col items-center gap-1 text-center">
        <h2 className="text-section-title text-primary">{t("orgChart.onlyYou.title")}</h2>
        <p className="text-body text-secondary">{t("orgChart.onlyYou.hint")}</p>
      </div>
      {action}
    </div>
  );
}
