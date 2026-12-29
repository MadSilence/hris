"use client";

import { PersonName } from "@/components/ui/PersonName";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  Building03Icon,
  City01Icon,
  HierarchySquare02Icon,
  LinkSquare02Icon,
  DragDropVerticalIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

import {
  CloseButton,
  DetailRow,
  FoldPill,
  PersonFace,
  cardFrame,
  type CardLook,
} from "@/components/modules/organization/orgChart/components/CardParts";

export type UnitKind = "company" | "department";

export type UnitFace = {
  kind: UnitKind;
  name: string;
  count: number;
  lead: { id: string; name: string; avatarUrl: string | null } | null;
  leadHidden: boolean;
  /** The company's own logo, for its card. */
  logoUrl?: string | null;
};

export type PickedUnit = {
  partOf: string | null;
  inside: string[];
  /** The first people of the unit, by name. */
  people: { id: string; name: string; avatarUrl: string | null }[];
  /** The People list filtered to the unit; null for the company. */
  peopleHref: string | null;
  onClose: () => void;
};

const KIND_ICON = { company: City01Icon, department: Building03Icon } as const;

/** How many of the unit's people the open card lists before "See all". */
export const UNIT_PEOPLE_SHOWN = 5;

export function UnitCard({
  unit,
  look,
  grip,
  yours,
  fold,
  onPick,
  picked,
}: {
  unit: UnitFace;
  look: CardLook;
  /** Edit mode: a grip on every department. */
  grip?: boolean;
  /** The reader's own department, just found. */
  yours?: boolean;
  fold?: { count: number; folded: boolean; onToggle: () => void };
  onPick?: () => void;
  picked?: PickedUnit;
}) {
  const t = useTranslations("organization");
  const kindLine =
    unit.kind === "company"
      ? t("orgChart.company.kind", { count: unit.count })
      : t("orgChart.unit.department", { count: unit.count });

  const head = (
    <span className={cn("flex min-w-0 items-center gap-2.5", picked ? "pr-10" : "")}>
      <span className="flex size-8 flex-none items-center justify-center rounded-control bg-mist text-secondary">
        <Icon icon={KIND_ICON[unit.kind]} size="sm" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-card-title text-primary">{unit.name}</span>
        <span className="truncate text-hint text-tertiary">{kindLine}</span>
      </span>
    </span>
  );

  if (picked && look === "picked") {
    const rest = unit.count - picked.people.length;
    return (
      <div data-canvas-card className={cn(cardFrame("picked", false), "cursor-default")}>
        <CloseButton onClick={picked.onClose} />
        {head}
        <div className="flex flex-col gap-0.5 border-t border-divider pt-2.5">
          {unit.kind !== "company" && (unit.lead || !unit.leadHidden) ? (
            <DetailRow icon={UserIcon} label={t("orgChart.unit.lead")}>
              {unit.lead ? (
                <>
                  <PersonFace name={unit.lead.name} avatarUrl={unit.lead.avatarUrl} className="size-5" />
                  <PersonName id={unit.lead.id} name={unit.lead.name} className="truncate" />
                </>
              ) : (
                <span className="text-tertiary">{t("orgChart.unit.noLead")}</span>
              )}
            </DetailRow>
          ) : null}
          {picked.partOf ? (
            <DetailRow icon={Building03Icon} label={t("orgChart.unit.partOf")}>
              <span className="truncate">{picked.partOf}</span>
            </DetailRow>
          ) : null}
          {picked.inside.length > 0 ? (
            <DetailRow icon={HierarchySquare02Icon} label={t("orgChart.unit.inside")}>
              <span className="truncate">{picked.inside.join(", ")}</span>
            </DetailRow>
          ) : null}
        </div>
        {picked.people.length > 0 ? (
          <div className="flex flex-col gap-0.5 border-t border-divider pt-2.5">
            <span className="pb-1 text-label text-secondary">{t("orgChart.unit.people")}</span>
            {picked.people.map((p) => (
              <Link
                key={p.id}
                href={`/organization/people/${p.id}/personal`}
                className="flex h-8 items-center gap-2 rounded-control px-1 text-body text-primary no-underline hover:bg-subtle"
              >
                <PersonFace name={p.name} avatarUrl={p.avatarUrl} className="size-6" />
                <span className="truncate">{p.name}</span>
              </Link>
            ))}
            {rest > 0 && picked.peopleHref ? (
              <Link href={picked.peopleHref} className="px-1 pt-1 text-label text-accent-text no-underline hover:underline">
                {t("orgChart.unit.seeAll", { count: unit.count })}
              </Link>
            ) : null}
          </div>
        ) : null}
        {picked.peopleHref ? (
          <div className="flex justify-end">
            <Button asChild variant="secondary" size="sm">
              <Link href={picked.peopleHref} className="no-underline">
                <Icon icon={LinkSquare02Icon} size="sm" />
                {t("orgChart.unit.openInPeople")}
              </Link>
            </Button>
          </div>
        ) : null}
      </div>
    );
  }

  const faceLead =
    unit.kind === "company" ? null : unit.lead ? (
      <span className="flex min-w-0 items-center gap-1.5 text-label font-normal text-secondary">
        <PersonFace name={unit.lead.name} avatarUrl={unit.lead.avatarUrl} className="size-4" />
        <span className="truncate">{unit.lead.name}</span>
      </span>
    ) : unit.leadHidden ? null : (
      <span className="text-label font-normal text-tertiary">{t("orgChart.unit.noLead")}</span>
    );

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={unit.name}
      onClick={onPick}
      onKeyDown={(e) => {
        // A key pressed on the fold pill inside belongs to the pill.
        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ") && onPick) {
          e.preventDefault();
          onPick();
        }
      }}
      className={cn(cardFrame(look, Boolean(onPick)), "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent-ring")}
    >
      <span className="flex min-w-0 items-center gap-2.5 pr-11">
        {unit.kind === "company" ? (
          <CompanyTile name={unit.name} logoUrl={unit.logoUrl ?? null} />
        ) : (
          <span className="flex size-8 flex-none items-center justify-center rounded-popover bg-mist text-secondary">
            <Icon icon={KIND_ICON[unit.kind]} size="sm" />
          </span>
        )}
        <span className="truncate text-card-title text-primary">{unit.name}</span>
      </span>
      {unit.kind === "company" ? (
        <>
          <span className="truncate text-label font-normal text-secondary">{t("orgChart.company.label")}</span>
          <span className="truncate text-hint text-tertiary">{t("orgChart.company.people", { count: unit.count })}</span>
        </>
      ) : (
        <>
          {faceLead}
          <span className="flex min-w-0 items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-hint text-tertiary">{kindLine}</span>
            {yours ? (
              <span className="rounded-pill bg-accent-subtle px-2 py-0.5 text-hint font-semibold text-accent-text">
                {t("orgChart.unit.yours")}
              </span>
            ) : null}
          </span>
        </>
      )}
      {grip ? (
        <span aria-hidden className="absolute top-4 right-3 flex text-tertiary">
          <Icon icon={DragDropVerticalIcon} size="sm" />
        </span>
      ) : null}
      {fold ? <FoldPill {...fold} units /> : null}
    </div>
  );
}

/** The company's mark on its card: the logo, or its first letter on the accent. */
function CompanyTile({ name, logoUrl }: { name: string; logoUrl: string | null }) {
  if (logoUrl) {
    // Not next/image: an upload of unknown size from the company's address.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoUrl} alt="" width={32} height={32} className="size-8 flex-none rounded-popover object-cover" />;
  }
  return (
    <span className="flex size-8 flex-none items-center justify-center rounded-popover bg-accent text-label font-semibold text-on-accent">
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
