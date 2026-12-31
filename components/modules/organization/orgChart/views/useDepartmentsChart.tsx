"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Building03Icon } from "@hugeicons/core-free-icons";

import { useAccess } from "@/components/auth/useAccess";
import { useMoveDepartment } from "@/components/modules/settings/modules/departments/hooks/useMoveDepartment/useMoveDepartment";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { CanvasToolButton } from "@/components/ui/Canvas";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { canAccess } from "@/models/access";
import type { OrgChartUnit } from "@/models/orgChart/OrgChartUnit";
import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";

import type { ChartContent, ChartPlace } from "@/components/modules/organization/orgChart/canvas";
import { PersonFace } from "@/components/modules/organization/orgChart/components/CardParts";
import { personName } from "@/components/modules/organization/orgChart/components/PersonCard";
import {
  UNIT_PEOPLE_SHOWN,
  UnitCard,
  type PickedUnit,
  type UnitFace,
} from "@/components/modules/organization/orgChart/components/UnitCard";
import {
  ORG_CHART_UNITS_QK,
  useOrgChartUnits,
} from "@/components/modules/organization/orgChart/hooks/useOrgChartUnits";
import { pathTo, type LayoutTree } from "@/components/modules/organization/orgChart/layout/orgLayout";
import { CARD_H, UNIT_W } from "@/components/modules/organization/orgChart/utils/cardSize";
import { unitPeopleHref } from "@/components/modules/organization/orgChart/utils/chartView";
import { compareNames } from "@/lib/compareNames";

const COMPANY_ID = "company";
const NOBODY: string[] = [];
const NO_UNITS: OrgChartUnit[] = [];
const unitSize = () => ({ w: UNIT_W, h: CARD_H });

/** The departments under the company; one whose parent the reader may not see stands at the top. */
function departmentTrees(units: OrgChartUnit[], byId: ReadonlyMap<string, OrgChartUnit>): LayoutTree[] {
  const inside = new Map<string | null, OrgChartUnit[]>();
  for (const u of units) {
    const parent = u.parentId && byId.has(u.parentId) ? u.parentId : null;
    inside.set(parent, [...(inside.get(parent) ?? []), u]);
  }
  const toTree = (u: OrgChartUnit): LayoutTree => ({ id: u.id, children: (inside.get(u.id) ?? []).map(toTree) });
  return [{ id: COMPANY_ID, children: (inside.get(null) ?? []).map(toTree) }];
}

/** The chart by departments: the company over its departments, and one put inside another by hand. */
export function useDepartmentsChart({
  users,
  meId,
  place,
  isShown,
}: {
  users: OrgChartUser[] | undefined;
  meId: string | null | undefined;
  place: ChartPlace;
  isShown: boolean;
}) {
  const t = useTranslations("organization");
  const queryClient = useQueryClient();
  const { company } = useCompanyData();
  const { access } = useAccess();
  const mayEdit = canAccess({ access, resource: "ORG.DEPARTMENT", action: "EDIT" });
  const moveDepartment = useMoveDepartment();
  const { found, pick, setFound, setPending, unfold } = place;

  const units = useOrgChartUnits(isShown ? "DEPARTMENT" : null);
  const list = units.data ?? NO_UNITS;
  const byId = useMemo(() => new Map(list.map((u) => [u.id, u])), [list]);
  const trees = useMemo(() => departmentTrees(list, byId), [list, byId]);
  const people = useMemo(() => new Map((users ?? []).map((u) => [u.id, u])), [users]);
  const me = meId ? people.get(meId) : undefined;

  const faceOf = (id: string): UnitFace => {
    if (id === COMPANY_ID) {
      return {
        kind: "company",
        name: company?.name ?? "",
        count: users?.length ?? 0,
        lead: null,
        leadHidden: false,
        logoUrl: company?.companyLogo ?? null,
      };
    }
    const u = byId.get(id)!;
    return {
      kind: "department",
      name: u.name,
      count: u.totalPeople,
      lead: u.lead ? { id: u.lead.id, name: u.lead.name, avatarUrl: u.lead.avatarUrl } : null,
      leadHidden: u.leadHidden,
    };
  };

  const openCardOf = (id: string): PickedUnit => {
    const unit = byId.get(id);
    const above = unit?.parentId ? (byId.get(unit.parentId)?.name ?? null) : id === COMPANY_ID ? null : (company?.name ?? null);
    const inside = id === COMPANY_ID ? trees[0].children.map((c) => c.id) : list.filter((u) => u.parentId === id).map((u) => u.id);
    return {
      partOf: above,
      inside: inside.map((one) => byId.get(one)?.name ?? ""),
      people: (unit?.people ?? [])
        .map((pid) => people.get(pid))
        .filter((u): u is OrgChartUser => Boolean(u))
        .sort((a, b) => compareNames(personName(a), personName(b)))
        .slice(0, UNIT_PEOPLE_SHOWN)
        .map((u) => ({ id: u.id, name: personName(u), avatarUrl: u.avatarUrl })),
      peopleHref: unit ? unitPeopleHref("sys:department", id) : null,
      onClose: () => pick(null),
    };
  };

  // A unit counts everybody under it, so the reader is in the whole way down; theirs is the deepest.
  const myDepartment = useMemo(
    () =>
      meId
        ? (list
            .filter((u) => u.people.includes(meId))
            .sort((a, b) => pathTo(trees, b.id).length - pathTo(trees, a.id).length)[0]?.id ?? null)
        : null,
    [list, meId, trees],
  );
  const findMyDepartment = () => {
    if (!myDepartment) return;
    unfold(pathTo(trees, myDepartment).slice(0, -1));
    pick(null);
    setFound(myDepartment);
    setPending({ kind: "centre", id: myDepartment, zoom: 1 });
  };

  /** Whether the department may go there: not into itself, its own branch, or where it already is. */
  const canPutInside = (id: string, parentId: string | null) =>
    (byId.get(id)?.parentId ?? null) !== parentId && (!parentId || !pathTo(trees, parentId).includes(id));

  const putInside = async (id: string, parentId: string | null) => {
    const name = byId.get(id)?.name ?? "";
    try {
      await moveDepartment.mutateAsync({ id, parentId });
      await queryClient.invalidateQueries({ queryKey: [ORG_CHART_UNITS_QK] });
      if (parentId) unfold(pathTo(trees, parentId));
      showSuccess(
        parentId
          ? t("orgChart.editDepartments.moved", { name, parent: byId.get(parentId)?.name ?? "" })
          : t("orgChart.editDepartments.movedToTop", { name }),
      );
    } catch (failed) {
      showError(failed);
    }
  };

  const content: ChartContent = {
    by: "departments",
    trees,
    group: NOBODY,
    size: unitSize,
    foldCount: (_id, children) => children,
    focusId: null,
    lit: null,
    card: (id, { look, picked, grip, fold }) => (
      <UnitCard
        unit={faceOf(id)}
        look={look}
        grip={grip}
        yours={found === id}
        fold={fold}
        onPick={() => pick(id)}
        picked={picked ? openCardOf(id) : undefined}
      />
    ),
    dragged: (id) => (byId.has(id) ? <UnitCard unit={faceOf(id)} look="dragging" grip /> : null),
    imageCard: (id) => {
      const face = faceOf(id);
      return { title: face.name, lines: [face.lead?.name ?? ""] };
    },
    finder:
      me && myDepartment ? (
        <CanvasToolButton
          label={t("orgChart.rail.findMyDepartment")}
          hint={t("orgChart.rail.findMyDepartmentHint")}
          onClick={findMyDepartment}
        >
          <PersonFace name={personName(me)} avatarUrl={me.avatarUrl} className="size-7" />
        </CanvasToolButton>
      ) : null,
    tool: null,
    footer: null,
    editing: {
      allowed: mayEdit && list.length > 0,
      toolLabel: t("orgChart.rail.editDepartments"),
      title: t("orgChart.editDepartments.title"),
      hint: t("orgChart.editDepartments.hint"),
      movable: (id) => byId.has(id),
      isTop: (overId) => overId === COMPANY_ID,
      canPut: canPutInside,
      put: (id, underId) => void putInside(id, underId),
      targetLook: "lit",
      words: (id, underId) =>
        t("orgChart.editDepartments.goesInside", {
          name: byId.get(id)?.name ?? "",
          parent: byId.get(underId)?.name ?? "",
        }),
      place: {
        icon: Building03Icon,
        iconSize: "sm",
        label: t("orgChart.editDepartments.dropToTop"),
        shownFor: (id) => canPutInside(id, null),
        className: "left-24 h-12 bg-accent-subtle px-4 text-label text-accent-text top-34 @min-[960px]:top-24",
        idleClassName: "border-transparent",
      },
    },
  };

  return { content, units };
}
