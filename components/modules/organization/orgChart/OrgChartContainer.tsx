"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown01Icon,
  ArrowExpandIcon,
  Building03Icon,
  DragDropVerticalIcon,
  UserRemove01Icon,
  Download04Icon,
  Image02Icon,
  PencilEdit02Icon,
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
import { Skeleton } from "@/components/desact/skeleton";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useAccess } from "@/components/auth/useAccess";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useAppFrame } from "@/components/layout/AppFrame/AppFrameContext";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import {
  CanvasBar,
  CanvasMinimap,
  CanvasLabelTip,
  CanvasToolButton,
  CanvasToolRail,
  CanvasToolRailDivider,
  CanvasZoom,
} from "@/components/ui/Canvas";
import { OrganizationFrame } from "@/components/modules/organization/components/OrganizationFrame";
import { AddPersonModal } from "@/components/modules/organization/components/AddPerson";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { cn } from "@/lib/cn";
import { saveBlob } from "@/lib/saveBlob";
import { canAccess } from "@/models/access";
import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";
import type { OrgChartUnit } from "@/models/orgChart/OrgChartUnit";

import {
  ORG_CHART_QK,
  useOrgChart,
} from "@/components/modules/organization/orgChart/hooks/useOrgChart";
import {
  ORG_CHART_UNITS_QK,
  useOrgChartUnits,
} from "@/components/modules/organization/orgChart/hooks/useOrgChartUnits";
import { useMoveDepartment } from "@/components/modules/settings/modules/departments/hooks/useMoveDepartment/useMoveDepartment";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  useCanvasView,
} from "@/components/modules/organization/orgChart/hooks/useCanvasView";
import {
  boundsOf,
  branchOf,
  layoutForest,
  pathTo,
  type Box,
  type Layout,
  type LayoutTree,
  type Size,
} from "@/components/modules/organization/orgChart/layout/orgLayout";
import { minimapCovers } from "@/components/modules/organization/orgChart/minimapCovers";
import {
  buildOrgForest,
  canBeManagerOf,
  canLoseManager,
  descendantsOf,
} from "@/components/modules/organization/orgChart/utils/buildOrgTree";
import {
  branchSizes,
  contains,
  fitArea,
  minimapMark,
  nearestCard,
} from "@/components/modules/organization/orgChart/utils/chartFit";
import {
  CARD_H,
  CARD_W,
  PICKED_W,
  UNIT_W,
  personCardSize,
} from "@/components/modules/organization/orgChart/utils/cardSize";
import {
  drawChartImage,
  type ImageCard,
} from "@/components/modules/organization/orgChart/utils/chartImage";
import {
  CHART_TEAM_PARAM,
  CHART_VIEW_PARAM,
  chartTeamHref,
  chartViewHref,
  parseChartView,
  unitPeopleHref,
  type ChartBy,
} from "@/components/modules/organization/orgChart/utils/chartView";
import { waysToTeam } from "@/components/modules/organization/orgChart/utils/teamOnChart";
import { wheelZoomFactor } from "@/components/modules/organization/orgChart/utils/wheelZoom";
import { openingView } from "@/components/modules/organization/orgChart/utils/openingView";
import {
  PersonCard,
  personName,
  teamsOf,
} from "@/components/modules/organization/orgChart/components/PersonCard";
import { PersonFace } from "@/components/modules/organization/orgChart/components/CardParts";
import { TeamLine, TeamPicker } from "@/components/modules/organization/orgChart/components/TeamOnChart";
import {
  UNIT_PEOPLE_SHOWN,
  UnitCard,
  type UnitFace,
} from "@/components/modules/organization/orgChart/components/UnitCard";

const COMPANY_ID = "company";
/** The root's top this far below the canvas's top when the chart opens. */
const OPEN_TOP = 88;
/** Room kept around what a fit shows. */
const FIT_PADDING = 40;
/** Room kept between the row of tools and what a fit shows under it. */
const TOOLS_GAP = 24;
/** A skeleton only for a wait the reader would notice. */
const SKELETON_DELAY_MS = 300;
/** A press that moves less than this is a click, not a drag. */
const DRAG_THRESHOLD = 4;
/** A press on the minimap's same card within this long is the same press, still moving. */
const MINIMAP_REPEAT_MS = 400;
/** Cards this far outside the screen are still drawn, so a pan does not show them arriving. */
const CULL_MARGIN = 240;
/** Until the open card has been measured. */
const PICKED_ESTIMATE = 420;

type Picked = { id: string; changing: boolean } | null;

type Drag = {
  id: string;
  /** The pointer's offset from the card's top left, in world units. */
  dx: number;
  dy: number;
  x: number;
  y: number;
  targetId: string | null;
  /** Over a place with nobody above it rather than a card: the drop removes the manager, or the parent department. */
  noParent: boolean;
  /** Over the drop place pinned to the viewport, which stays reachable however far the chart is scrolled. */
  overPlace: boolean;
  allowed: boolean;
};

/** The minimap's mark when no card is on screen. */
const NOWHERE: Box = { x: 0, y: 0, w: 0, h: 0 };

const intersects = (a: Box, b: Box) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export default function OrgChartContainer() {
  useAppFrame("full");
  const t = useTranslations("organization");
  const queryClient = useQueryClient();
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
  const units = useOrgChartUnits(chartBy === "departments" ? "DEPARTMENT" : null);
  const teamUnits = useOrgChartUnits(chartBy === "people" ? "TEAM" : null);
  const { access } = useAccess();
  const canEditDepartments = canAccess({ access, resource: "ORG.DEPARTMENT", action: "EDIT" });
  const moveDepartment = useMoveDepartment();
  // A manager change held with Undo shows at once; the chart's own data catches up when the server applies it.
  const [moved, setMoved] = useState<ReadonlyMap<string, string | null>>(new Map());
  useEffect(() => {
    if (!users) return;
    setMoved((prev) => {
      const left = [...prev].filter(([id, managerId]) => (users.find((u) => u.id === id)?.managerId ?? null) !== managerId);
      return left.length === prev.size ? prev : new Map(left);
    });
  }, [users]);
  const shownUsers = useMemo(
    () =>
      moved.size === 0
        ? users
        : users?.map((u) => (moved.has(u.id) ? { ...u, managerId: moved.get(u.id) ?? null, managerHidden: false } : u)),
    [users, moved],
  );
  const forest = useMemo(() => buildOrgForest(shownUsers ?? []), [shownUsers]);

  const view = useCanvasView();
  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  });
  const [canvasEl, setCanvasEl] = useState<HTMLDivElement | null>(null);
  const measureCanvas = view.ref;
  const canvasRef = useCallback(
    (el: HTMLDivElement | null) => {
      measureCanvas(el);
      setCanvasEl(el);
    },
    [measureCanvas],
  );

  const [open, setOpen] = useState<Set<string>>(new Set());
  const [picked, setPicked] = useState<Picked>(null);
  const [pickedHeight, setPickedHeight] = useState(PICKED_ESTIMATE);
  const [pickedMeasured, setPickedMeasured] = useState(false);
  const [editing, setEditing] = useState(false);
  /** The reader's own department, after "Find my department". */
  const [mine, setMine] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dropPlace = useRef<HTMLDivElement | null>(null);
  /** The row of tools at the top; it is taller while a bar stands under it. */
  const tools = useRef<HTMLDivElement | null>(null);
  /** What the next layout should bring into view: a branch just opened, a person, or everything. */
  const [pending, setPending] = useState<{
    kind: "branch" | "centre" | "fit" | "open" | "team";
    id?: string;
    /** Centre at this zoom rather than the current one. */
    zoom?: number;
  } | null>(null);

  // ---- The trees -------------------------------------------------------------------------------------------------

  const unitList: OrgChartUnit[] = useMemo(
    () => (chartBy === "people" ? [] : (units.data ?? [])),
    [chartBy, units.data],
  );
  const unitsById = useMemo(() => new Map(unitList.map((u) => [u.id, u])), [unitList]);

  const trees: LayoutTree[] = useMemo(() => {
    if (chartBy === "people") {
      const toTree = (n: (typeof forest.trees)[number]): LayoutTree => ({
        id: n.id,
        children: n.children.map(toTree),
      });
      return forest.trees.map(toTree);
    }
    const kids = new Map<string | null, OrgChartUnit[]>();
    for (const u of unitList) {
      const parent = u.parentId && unitsById.has(u.parentId) ? u.parentId : null;
      kids.set(parent, [...(kids.get(parent) ?? []), u]);
    }
    const toTree = (u: OrgChartUnit): LayoutTree => ({
      id: u.id,
      children: (kids.get(u.id) ?? []).map(toTree),
    });
    return [{ id: COMPANY_ID, children: (kids.get(null) ?? []).map(toTree) }];
  }, [chartBy, forest, unitList, unitsById]);

  const group = useMemo(
    () => (chartBy === "people" ? forest.noManager.map((u) => u.id) : []),
    [chartBy, forest],
  );
  const topId = trees[0]?.id ?? null;

  const allWithChildren = useMemo(() => {
    const out: string[] = [];
    const walk = (n: LayoutTree) => {
      if (n.children.length) out.push(n.id);
      n.children.forEach(walk);
    };
    trees.forEach(walk);
    return out;
  }, [trees]);

  const nodes = useMemo(() => {
    const out = new Map<string, LayoutTree>();
    const walk = (n: LayoutTree) => {
      out.set(n.id, n);
      n.children.forEach(walk);
    };
    trees.forEach(walk);
    return out;
  }, [trees]);

  const collapsed = useMemo(
    () => new Set(allWithChildren.filter((id) => !open.has(id))),
    [allWithChildren, open],
  );

  // Teams whose people the reader may not see have nobody to light up.
  const teams = useMemo(
    () =>
      (teamUnits.data ?? [])
        .filter((one) => one.people.length > 0)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [teamUnits.data],
  );
  const teamId = searchParams.get(CHART_TEAM_PARAM);
  const team = (chartBy === "people" && teams.find((one) => one.id === teamId)) || null;
  const lit = useMemo(() => (team ? new Set(team.people) : null), [team]);
  const teamMembers = useMemo(
    () =>
      lit &&
      [...lit]
        .map((id) => forest.byId.get(id))
        .filter((u): u is OrgChartUser => Boolean(u))
        .sort((a, b) => personName(a).localeCompare(personName(b))),
    [lit, forest],
  );

  const pickedId = picked?.id ?? null;
  const size = useCallback(
    (id: string): Size => {
      if (id === pickedId) return { w: PICKED_W, h: pickedHeight };
      if (chartBy !== "people") return { w: UNIT_W, h: CARD_H };
      const u = forest.byId.get(id);
      return u ? personCardSize(personName(u)) : { w: CARD_W, h: CARD_H };
    },
    [chartBy, forest, pickedId, pickedHeight],
  );

  const layout: Layout = useMemo(
    () => layoutForest({ trees, group, size, collapsed }),
    [trees, group, size, collapsed],
  );
  // The minimap draws the whole company, every branch open, whatever is folded on screen.
  const wholeLayout: Layout = useMemo(
    () => (collapsed.size === 0 ? layout : layoutForest({ trees, group, size, collapsed: new Set() })),
    [layout, trees, group, size, collapsed],
  );
  const branchSize = useMemo(() => branchSizes(trees), [trees]);

  // ---- Opening: the top person and their first level, at 100 % ----------------------------------------------------

  const ready = Boolean(users) && (chartBy === "people" || Boolean(units.data));
  const opened = useRef<string | null>(null);
  const focusId = searchParams.get("person");

  useEffect(() => {
    // The person is part of it: a link to somebody else may arrive while the chart is already open.
    const opening = `${chartBy}:${chartBy === "people" ? (focusId ?? "") : ""}`;
    if (!ready || !topId || opened.current === opening) return;
    const cleared = opened.current?.startsWith(`${chartBy}:`) && !focusId;
    opened.current = opening;
    if (cleared) return;
    const target = chartBy === "people" && focusId && forest.byId.has(focusId) ? focusId : null;
    setOpen(new Set([topId, ...(target ? pathTo(trees, target).slice(0, -1) : [])]));
    if (target) {
      setPicked({ id: target, changing: false });
      setPickedMeasured(false);
      setPending({ kind: "centre", id: target });
    } else {
      setPicked(null);
      setPending({ kind: "open" });
    }
  }, [ready, topId, chartBy, focusId, forest, trees]);

  // A team lit up is opened to once, when it is picked or came with the address; folding after that is the reader's.
  const openedTeam = useRef<string | null>(null);
  useEffect(() => {
    if (!team) {
      openedTeam.current = null;
      return;
    }
    if (!ready || openedTeam.current === team.id) return;
    openedTeam.current = team.id;
    setOpen((prev) => new Set([...prev, ...waysToTeam(trees, new Set(team.people))]));
    setPicked(null);
    setPending({ kind: "team" });
  }, [team, ready, trees]);

  // Brings into view what the last action asked for, once the layout has it.
  useLayoutEffect(() => {
    if (!pending || view.size.w === 0) return;
    const boxes = layout.boxes;
    const row = tools.current;
    const under = row ? row.offsetTop + row.offsetHeight + TOOLS_GAP : FIT_PADDING;
    if (pending.kind === "open") {
      const top = topId ? boxes.get(topId) : undefined;
      if (!top) return;
      const opening = openingView(top, view.size, { top: Math.max(OPEN_TOP, under) });
      if (!opening) return;
      view.setView(opening);
    } else if (pending.kind === "fit") {
      const area = fitArea(trees[0], boxes);
      if (!area) return;
      view.fit(area, { padding: FIT_PADDING, top: under });
    } else if (pending.kind === "team") {
      const cards = [...(lit ?? [])].map((id) => boxes.get(id)).filter((b): b is Box => Boolean(b));
      if (cards.length > 0) view.fit(boundsOf(cards), { padding: OPEN_TOP, top: Math.max(OPEN_TOP, under), noZoomIn: true });
    } else if (pending.id) {
      const box = boxes.get(pending.id);
      if (!box) return;
      // The open card is laid out at a guessed height until it has been drawn; centred on the guess, it sits high.
      if (pending.kind === "centre" && picked?.id === pending.id && !pickedMeasured) return;
      if (pending.kind === "centre") view.centre(box, pending.zoom);
      else {
        const branch = branchOf(trees, pending.id)
          .map((id) => boxes.get(id))
          .filter((b): b is Box => Boolean(b));
        const area = boundsOf(branch);
        const inView =
          intersects(area, view.visible) &&
          area.x >= view.visible.x &&
          area.y >= view.visible.y &&
          area.x + area.w <= view.visible.x + view.visible.w &&
          area.y + area.h <= view.visible.y + view.visible.h;
        if (!inView) view.fit(area, { padding: FIT_PADDING, top: under, noZoomIn: true });
      }
    }
    setPending(null);
  }, [pending, layout, view, topId, trees, picked, pickedMeasured, lit]);

  // ---- Actions ---------------------------------------------------------------------------------------------------

  const toggle = useCallback(
    (id: string) => {
      const next = new Set(open);
      if (next.has(id)) next.delete(id);
      else {
        next.add(id);
        setPending({ kind: "branch", id });
      }
      setOpen(next);
    },
    [open],
  );

  const pick = useCallback(
    (id: string | null) => {
      setMine(null);
      setPicked(id ? { id, changing: false } : null);
      // The same card picked again is the same element: it is not measured anew, so its height stands.
      if (id === pickedId) return;
      setPickedHeight(PICKED_ESTIMATE);
      setPickedMeasured(false);
    },
    [pickedId],
  );

  // A unit counts everybody under it, so the reader is in the whole way down; theirs is the deepest.
  const myDepartment = useMemo(
    () =>
      meId
        ? (unitList
            .filter((u) => u.people.includes(meId))
            .sort((a, b) => pathTo(trees, b.id).length - pathTo(trees, a.id).length)[0]?.id ?? null)
        : null,
    [unitList, meId, trees],
  );
  const findMyDepartment = () => {
    if (!myDepartment) return;
    setOpen((prev) => new Set([...prev, ...pathTo(trees, myDepartment).slice(0, -1)]));
    pick(null);
    setMine(myDepartment);
    setPending({ kind: "centre", id: myDepartment, zoom: 1 });
  };

  const findMe = useCallback(() => {
    if (!meId || !forest.byId.has(meId)) return;
    setOpen((prev) => new Set([...prev, ...pathTo(trees, meId).slice(0, -1)]));
    pick(meId);
    // At 100 %: highlighting a card the reader cannot read at a far zoom finds nothing.
    setPending({ kind: "centre", id: meId, zoom: 1 });
  }, [meId, forest, trees, pick]);

  // A drag across the minimap passes over the same card many times; it is opened once.
  const lastGoneTo = useRef<{ id: string; at: number } | null>(null);

  // Two levels, not the whole company shrunk to dots: the branch pills and the minimap hold the rest.
  const fitTwoLevels = useCallback(() => {
    setOpen(new Set(topId ? [topId] : []));
    pick(null);
    setPending({ kind: "fit" });
  }, [topId, pick]);

  const goTo = useCallback(
    (id: string) => {
      const now = Date.now();
      const last = lastGoneTo.current;
      lastGoneTo.current = { id, at: now };
      if (last && last.id === id && now - last.at < MINIMAP_REPEAT_MS) return;
      setOpen((prev) => new Set([...prev, ...pathTo(trees, id).slice(0, -1)]));
      setPending({ kind: "centre", id });
    },
    [trees],
  );

  const changeManager = useCallback(
    async (userId: string, managerId: string | null) => {
      const person = forest.byId.get(userId);
      const forget = () =>
        setMoved((prev) => {
          const next = new Map(prev);
          next.delete(userId);
          return next;
        });
      const held = await holdWithUndo({
        kind: "USER_MANAGER_CHANGE",
        targetId: userId,
        payload: { managerId },
        message: managerId
          ? t("orgChart.managerChanged")
          : t("orgChart.noManagerNow", { name: person ? personName(person) : "" }),
        invalidate: () => queryClient.invalidateQueries({ queryKey: [ORG_CHART_QK] }),
        onUndone: forget,
        onSettled: forget,
      });
      if (!held) return;
      setMoved((prev) => new Map(prev).set(userId, managerId));
      // Dropped on No manager: the card moves to the group at the side and the chart stays where the reader left it.
      if (!managerId) return;
      setOpen((prev) => new Set([...prev, ...pathTo(trees, managerId), managerId]));
      setPicked({ id: userId, changing: false });
      setPending({ kind: "centre", id: userId });
    },
    [queryClient, t, trees, forest],
  );

  /** Whether the department may go there: not into itself, its own branch, or where it already is. */
  const canPutInside = (id: string, parentId: string | null) =>
    (unitsById.get(id)?.parentId ?? null) !== parentId && (!parentId || !pathTo(trees, parentId).includes(id));

  const putInside = async (id: string, parentId: string | null) => {
    const name = unitsById.get(id)?.name ?? "";
    try {
      await moveDepartment.mutateAsync({ id, parentId });
      await queryClient.invalidateQueries({ queryKey: [ORG_CHART_UNITS_QK] });
      if (parentId) setOpen((prev) => new Set([...prev, ...pathTo(trees, parentId)]));
      showSuccess(
        parentId
          ? t("orgChart.editDepartments.moved", { name, parent: unitsById.get(parentId)?.name ?? "" })
          : t("orgChart.editDepartments.movedToTop", { name }),
      );
    } catch (failed) {
      showError(failed);
    }
  };

  const canEditPeople = useMemo(() => (users ?? []).some((u) => u.canChangeManager), [users]);
  const canEdit = chartBy === "people" ? canEditPeople : canEditDepartments && unitList.length > 0;
  useEffect(() => {
    if (!canEdit) setEditing(false);
  }, [canEdit]);

  // Esc closes the open card; inside the manager search it only leaves the search (the field stops it).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (drag) setDrag(null);
      else if (picked) pick(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked, drag, pick]);

  // ---- Pan, zoom, drag ---------------------------------------------------------------------------------------------

  // The wheel must be able to refuse the page's own scroll, which React's passive listener cannot.
  useEffect(() => {
    if (!canvasEl) return;
    let controlHeld = false;
    const onControl = (e: KeyboardEvent) => {
      if (e.key === "Control") controlHeld = e.type === "keydown";
    };
    const letGo = () => {
      controlHeld = false;
    };
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-canvas-scroll]")) return;
      e.preventDefault();
      const v = viewRef.current;
      const r = canvasEl.getBoundingClientRect();
      const factor = wheelZoomFactor(e, controlHeld);
      if (factor !== null) v.zoomBy(factor, { x: e.clientX - r.left, y: e.clientY - r.top });
      else v.panBy(-e.deltaX, -e.deltaY);
    };
    canvasEl.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onControl);
    window.addEventListener("keyup", onControl);
    window.addEventListener("blur", letGo);
    return () => {
      canvasEl.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onControl);
      window.removeEventListener("keyup", onControl);
      window.removeEventListener("blur", letGo);
    };
  }, [canvasEl]);

  const press = useRef<{
    x: number;
    y: number;
    moved: boolean;
    cardId: string | null;
    pointer: number;
  } | null>(null);

  const toWorld = (clientX: number, clientY: number) => {
    const r = canvasEl?.getBoundingClientRect();
    const v = view.view;
    return { x: (clientX - (r?.left ?? 0) - v.x) / v.k, y: (clientY - (r?.top ?? 0) - v.y) / v.k };
  };

  const cardAt = (x: number, y: number, except: string): string | null => {
    for (const [id, b] of layout.boxes) {
      if (id !== except && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return id;
    }
    return null;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-canvas-control], [data-canvas-card], input, a, nav, [role=listbox]"))
      return;
    const card = target.closest<HTMLElement>("[data-card-id]");
    press.current = {
      x: e.clientX,
      y: e.clientY,
      moved: false,
      cardId: card?.dataset.cardId ?? null,
      pointer: e.pointerId,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!p.moved) {
      p.moved = true;
      e.currentTarget.setPointerCapture(p.pointer);
      const movable =
        p.cardId &&
        editing &&
        (chartBy === "people" ? forest.byId.get(p.cardId)?.canChangeManager : unitsById.has(p.cardId));
      if (movable && p.cardId) {
        const box = layout.boxes.get(p.cardId)!;
        const w = toWorld(p.x, p.y);
        setDrag({
          id: p.cardId,
          dx: w.x - box.x,
          dy: w.y - box.y,
          x: box.x,
          y: box.y,
          targetId: null,
          noParent: false,
          overPlace: false,
          allowed: true,
        });
        if (pickedId === p.cardId) pick(null);
        return;
      }
    }
    if (drag) {
      const w = toWorld(e.clientX, e.clientY);
      const place = dropPlace.current?.getBoundingClientRect();
      const overPlace = Boolean(
        place && e.clientX >= place.left && e.clientX <= place.right && e.clientY >= place.top && e.clientY <= place.bottom,
      );
      const over = overPlace ? null : cardAt(w.x, w.y, drag.id);
      const at = { ...drag, x: w.x - drag.dx, y: w.y - drag.dy, targetId: over, overPlace };
      if (chartBy === "departments") {
        const noParent = overPlace || over === COMPANY_ID;
        setDrag({
          ...at,
          noParent,
          allowed: noParent ? canPutInside(drag.id, null) : over === null || canPutInside(drag.id, over),
        });
        return;
      }
      const noParent = overPlace || (over === null && layout.group !== null && contains(layout.group, w.x, w.y));
      const allowed = noParent
        ? canLoseManager(forest.byId.get(drag.id))
        : over === null || (!forest.byId.has(over) ? false : canBeManagerOf(forest, drag.id, over));
      setDrag({ ...at, noParent, allowed });
    } else {
      view.panBy(e.movementX, e.movementY);
    }
  };

  const onPointerUp = () => {
    const p = press.current;
    press.current = null;
    if (drag) {
      const { id, targetId, noParent, allowed } = drag;
      setDrag(null);
      if (!allowed) return;
      if (chartBy === "departments") {
        if (noParent) void putInside(id, null);
        else if (targetId) void putInside(id, targetId);
        return;
      }
      if (targetId) void changeManager(id, targetId);
      else if (noParent) void changeManager(id, null);
      return;
    }
    if (p && !p.moved && !p.cardId) pick(null);
  };

  // ---- The open card's height, as it really is ---------------------------------------------------------------------

  const pickedObserver = useRef<ResizeObserver | null>(null);
  const pickedRef = useCallback((el: HTMLDivElement | null) => {
    pickedObserver.current?.disconnect();
    if (!el) return;
    const read = () => {
      setPickedHeight((h) => (Math.abs(h - el.offsetHeight) > 0.5 ? el.offsetHeight : h));
      setPickedMeasured(true);
    };
    read();
    if (typeof ResizeObserver !== "undefined") {
      pickedObserver.current = new ResizeObserver(read);
      pickedObserver.current.observe(el);
    }
  }, []);

  // ---- What the cards show ------------------------------------------------------------------------------------------

  const unitFace = useCallback(
    (id: string): UnitFace => {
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
      const u = unitsById.get(id)!;
      return {
        kind: "department",
        name: u.name,
        count: u.totalPeople,
        lead: u.lead ? { id: u.lead.id, name: u.lead.name, avatarUrl: u.lead.avatarUrl } : null,
        leadHidden: u.leadHidden,
      };
    },
    [company, unitsById, users],
  );

  const candidates = useMemo(() => {
    if (!picked?.changing) return [];
    const below = descendantsOf(forest, picked.id);
    return [...forest.byId.values()]
      .filter((u) => u.id !== picked.id && !below.has(u.id))
      .sort((a, b) => personName(a).localeCompare(personName(b)));
  }, [forest, picked]);

  const accentPath = useMemo(
    () => new Set(pickedId ? pathTo(trees, pickedId) : []),
    [pickedId, trees],
  );

  // Once the minimap lies over an open card it stays away until that card closes: coming and going with every pan would
  // blink, and it would vanish under the pointer that drags it.
  const [mapHiddenFor, setMapHiddenFor] = useState<string | null>(null);
  const pickedBox = pickedId ? layout.boxes.get(pickedId) : undefined;
  if (mapHiddenFor !== null && mapHiddenFor !== pickedId) setMapHiddenFor(null);
  else if (pickedId && mapHiddenFor === null && pickedBox && view.size.w > 0 && minimapCovers(pickedBox, view.view, view.size)) {
    setMapHiddenFor(pickedId);
  }

  // ---- Download what's on screen -------------------------------------------------------------------------------------

  const download = async () => {
    try {
      const cards: ImageCard[] = [];
      for (const [id, box] of layout.boxes) {
        if (!intersects(box, view.visible)) continue;
        if (chartBy === "people") {
          const u = forest.byId.get(id);
          if (!u) continue;
          cards.push({
            box,
            title: personName(u),
            lines: [u.jobName ?? "", [u.department?.name, teamsOf(u)].filter(Boolean).join(" · ")],
            accent: id === pickedId,
          });
        } else {
          const f = unitFace(id);
          cards.push({ box, title: f.name, lines: [f.lead?.name ?? ""], accent: id === pickedId });
        }
      }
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

  // ---- States --------------------------------------------------------------------------------------------------------

  const [slow, setSlow] = useState(false);
  const waiting = isLoading || (chartBy === "departments" && units.isLoading);
  useEffect(() => {
    if (!waiting) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), SKELETON_DELAY_MS);
    return () => clearTimeout(timer);
  }, [waiting]);

  // A failed refresh keeps the chart that is drawn.
  const failure = (!users && error) || (chartBy === "departments" && !units.data && units.error) || null;
  const me = meId ? forest.byId.get(meId) : undefined;
  const onlyYou = chartBy === "people" && users !== undefined && users.length <= 1;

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
      <PermissionGate resource="PEOPLE.PROFILE" action="MANAGE" scope="COMPANY">
        <Button glyph="add" type="button" onClick={() => setAddPersonOpen(true)}>
          {t("addPerson.title")}
        </Button>
      </PermissionGate>
    </>
  );

  const k = view.view.k;
  const fitsOnScreen =
    layout.bounds.x >= view.visible.x &&
    layout.bounds.y >= view.visible.y &&
    layout.bounds.x + layout.bounds.w <= view.visible.x + view.visible.w &&
    layout.bounds.y + layout.bounds.h <= view.visible.y + view.visible.h;
  const cull = {
    x: view.visible.x - CULL_MARGIN,
    y: view.visible.y - CULL_MARGIN,
    w: view.visible.w + 2 * CULL_MARGIN,
    h: view.visible.h + 2 * CULL_MARGIN,
  };

  const chartByIcon = chartBy === "people" ? UserGroupIcon : Building03Icon;

  return (
    <OrganizationFrame bleed actions={actions}>
      <div
        ref={canvasRef}
        aria-label={t("orgChart.canvas")}
        role="application"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          press.current = null;
          setDrag(null);
        }}
        className={cn(
          "dot-canvas @container relative mt-4 min-h-0 flex-1 touch-none overflow-hidden select-none",
          drag ? (drag.allowed ? "cursor-grabbing" : "cursor-not-allowed") : "cursor-default",
        )}
        style={
          {
            "--dot-step": `${16 * k}px`,
            "--dot-x": `${view.view.x}px`,
            "--dot-y": `${view.view.y}px`,
          } as React.CSSProperties
        }
      >
        {failure ? (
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
        ) : waiting ? (
          slow ? (
            <ChartSkeleton label={t("orgChart.loading")} />
          ) : null
        ) : onlyYou ? (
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
            <PermissionGate resource="PEOPLE.PROFILE" action="MANAGE" scope="COMPANY">
              <Button glyph="add" type="button" onClick={() => setAddPersonOpen(true)}>
                {t("addPerson.title")}
              </Button>
            </PermissionGate>
          </div>
        ) : (
          <>
            <div
              className={cn(
                "absolute top-0 left-0 origin-top-left",
                view.animated && !drag && "transition-transform duration-300 ease-out",
              )}
              style={{ transform: `translate(${view.view.x}px, ${view.view.y}px) scale(${k})` }}
            >
              <svg
                aria-hidden
                className="absolute top-0 left-0 overflow-visible"
                width={1}
                height={1}
              >
                {layout.connectors.map((c) => (
                  <path
                    key={`${c.from}-${c.to}`}
                    d={c.d}
                    fill="none"
                    strokeWidth={1.5}
                    className="stroke-strong"
                  />
                ))}
                {layout.connectors
                  .filter((c) => accentPath.has(c.from) && accentPath.has(c.to))
                  .map((c) => (
                    <path
                      key={`a-${c.from}-${c.to}`}
                      d={c.d}
                      fill="none"
                      strokeWidth={2}
                      className="stroke-accent"
                    />
                  ))}
              </svg>

              {layout.group ? (
                <div
                  className={cn(
                    "absolute rounded-card border border-dashed",
                    drag?.noParent && !drag.overPlace && drag.allowed
                      ? "border-[1.5px] border-accent-ring bg-accent-subtle"
                      : "border-strong",
                  )}
                  style={{
                    left: layout.group.x,
                    top: layout.group.y,
                    width: layout.group.w,
                    height: layout.group.h,
                  }}
                >
                  <span className="absolute top-2.5 left-3 text-hint font-semibold text-secondary">
                    {t("orgChart.noManagerGroup", { count: layout.group.count })}
                  </span>
                </div>
              ) : null}

              {[...layout.boxes].map(([id, box]) => {
                if (id !== pickedId && !intersects(box, cull)) return null;
                const isPicked = id === pickedId;
                const folded = collapsed.has(id);
                const node = nodes.get(id);
                const reports = node?.children.length ?? 0;
                // A person's pill counts the whole branch, so a folded card says how many stand behind it.
                const count = chartBy === "people" ? (branchSize.get(id) ?? reports) : reports;
                const fold = reports > 0 ? { count, folded, onToggle: () => toggle(id) } : undefined;
                const look = isPicked
                  ? "picked"
                  : drag?.id === id
                    ? "ghost"
                    : drag?.targetId === id && drag.allowed
                      ? chartBy === "people"
                        ? "target"
                        : "lit"
                      : lit?.has(id) || mine === id
                        ? "lit"
                        : "default";
                const faded = lit !== null && !lit.has(id) && !isPicked && !drag;

                if (chartBy !== "people") {
                  const face = unitFace(id);
                  const unit = unitsById.get(id);
                  const childUnits = (node?.children ?? []).map(
                    (c) => unitsById.get(c.id)?.name ?? "",
                  );
                  return (
                    <div
                      key={id}
                      ref={isPicked ? pickedRef : undefined}
                      data-card-id={id}
                      className={cn("absolute", editing && unit && !isPicked && "cursor-grab")}
                      style={{
                        left: box.x,
                        top: box.y,
                        width: box.w,
                        height: isPicked ? undefined : box.h,
                      }}
                    >
                      <UnitCard
                        unit={face}
                        look={look}
                        grip={editing && unit !== undefined}
                        yours={mine === id}
                        fold={fold}
                        onPick={() => pick(id)}
                        picked={
                          isPicked
                            ? {
                                partOf: unit?.parentId
                                  ? (unitsById.get(unit.parentId)?.name ?? null)
                                  : id === COMPANY_ID
                                    ? null
                                    : (company?.name ?? null),
                                inside: childUnits,
                                people: (unit?.people ?? [])
                                  .map((pid) => forest.byId.get(pid))
                                  .filter((u): u is OrgChartUser => Boolean(u))
                                  .sort((a, b) => personName(a).localeCompare(personName(b)))
                                  .slice(0, UNIT_PEOPLE_SHOWN)
                                  .map((u) => ({
                                    id: u.id,
                                    name: personName(u),
                                    avatarUrl: u.avatarUrl,
                                  })),
                                peopleHref: unit
                                  ? unitPeopleHref("sys:department", id)
                                  : null,
                                onClose: () => pick(null),
                              }
                            : undefined
                        }
                      />
                    </div>
                  );
                }

                const user = forest.byId.get(id);
                if (!user) return null;
                return (
                  <div
                    key={id}
                    ref={isPicked ? pickedRef : undefined}
                    data-card-id={id}
                    className={cn(
                      "absolute",
                      editing && user.canChangeManager && !isPicked && "cursor-grab",
                      faded && "opacity-40",
                    )}
                    style={{
                      left: box.x,
                      top: box.y,
                      width: box.w,
                      height: isPicked ? undefined : box.h,
                    }}
                  >
                    <PersonCard
                      user={user}
                      isYou={id === meId}
                      look={look}
                      grip={editing && user.canChangeManager}
                      fold={fold}
                      onPick={() => pick(id)}
                      picked={
                        isPicked
                          ? {
                              mode: picked?.changing ? "change" : "default",
                              manager: user.managerId
                                ? (forest.byId.get(user.managerId) ?? null)
                                : null,
                              reportsCount: forest.reportsById.get(id)?.length ?? 0,
                              candidates,
                              onClose: () => pick(null),
                              onStartChange: () => setPicked({ id, changing: true }),
                              onCancelChange: () => setPicked({ id, changing: false }),
                              onChoose: (managerId) => {
                                setPicked({ id, changing: false });
                                void changeManager(id, managerId);
                              },
                            }
                          : undefined
                      }
                    />
                  </div>
                );
              })}

              {drag?.targetId && !drag.noParent && drag.allowed && chartBy === "departments" ? (
                <DropWords box={layout.boxes.get(drag.targetId)}>
                  {t("orgChart.editDepartments.goesInside", {
                    name: unitsById.get(drag.id)?.name ?? "",
                    parent: unitsById.get(drag.targetId)?.name ?? "",
                  })}
                </DropWords>
              ) : null}

              {drag && (unitsById.has(drag.id) || forest.byId.get(drag.id)) ? (
                <div
                  className="pointer-events-none absolute z-20"
                  style={{
                    left: drag.x,
                    top: drag.y,
                    width: layout.boxes.get(drag.id)?.w,
                    height: layout.boxes.get(drag.id)?.h,
                  }}
                >
                  {unitsById.has(drag.id) ? (
                    <UnitCard unit={unitFace(drag.id)} look="dragging" grip />
                  ) : (
                    <PersonCard user={forest.byId.get(drag.id)!} isYou={drag.id === meId} look="dragging" grip />
                  )}
                </div>
              ) : null}
            </div>

            <CanvasToolRail label={t("orgChart.rail.label")} className="absolute top-6 left-6 z-10">
              {me && chartBy === "people" ? (
                <CanvasToolButton
                  label={t("orgChart.rail.findMe")}
                  onClick={findMe}
                >
                  <PersonFace name={personName(me)} avatarUrl={me.avatarUrl} className="size-7" />
                </CanvasToolButton>
              ) : null}
              {me && myDepartment ? (
                <CanvasToolButton
                  label={t("orgChart.rail.findMyDepartment")}
                  hint={t("orgChart.rail.findMyDepartmentHint")}
                  onClick={findMyDepartment}
                >
                  <PersonFace name={personName(me)} avatarUrl={me.avatarUrl} className="size-7" />
                </CanvasToolButton>
              ) : null}
              <CanvasToolButton
                label={t("orgChart.rail.fit")}
                onClick={fitTwoLevels}
              >
                <Icon icon={ArrowExpandIcon} size="md" />
              </CanvasToolButton>
              {canEdit ? (
                <>
                  <CanvasToolRailDivider />
                  <CanvasToolButton
                    label={chartBy === "people" ? t("orgChart.rail.edit") : t("orgChart.rail.editDepartments")}
                    pressed={editing}
                    onClick={() => setEditing((v) => !v)}
                  >
                    <Icon icon={PencilEdit02Icon} size="md" />
                  </CanvasToolButton>
                </>
              ) : null}
            </CanvasToolRail>

            {team && teamMembers ? (
              <TeamLine
                team={team}
                members={teamMembers}
                className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2"
              />
            ) : null}

            {drag && (chartBy === "people" || canPutInside(drag.id, null)) ? (
              <div
                ref={dropPlace}
                data-drop-place
                data-over={(drag.overPlace && drag.allowed) || undefined}
                className={cn(
                  "absolute z-10 flex items-center gap-2 rounded-card border border-dashed font-medium",
                  chartBy === "people"
                    ? "bottom-6 left-1/2 h-14 -translate-x-1/2 px-6 text-body shadow-raised"
                    : "left-24 h-12 bg-accent-subtle px-4 text-label text-accent-text top-34 @min-[960px]:top-24",
                  drag.overPlace && drag.allowed
                    ? "border-accent-ring bg-accent-subtle text-accent"
                    : chartBy === "people"
                      ? "border-strong bg-card text-secondary"
                      : "border-transparent",
                )}
              >
                <Icon icon={chartBy === "people" ? UserRemove01Icon : Building03Icon} size={chartBy === "people" ? "md" : "sm"} />
                {chartBy === "people" ? t("orgChart.edit.dropToRemove") : t("orgChart.editDepartments.dropToTop")}
              </div>
            ) : null}

            {(collapsed.size > 0 || !fitsOnScreen) && layout.boxes.size > 0 && mapHiddenFor === null ? (
              <CanvasMinimap
                label={t("orgChart.minimap")}
                className="absolute right-6 bottom-19 z-10"
                bounds={wholeLayout.bounds}
                blocks={[...wholeLayout.boxes.values()]}
                view={
                  wholeLayout === layout
                    ? view.visible
                    : (minimapMark(layout.boxes, wholeLayout.boxes, view.visible) ?? NOWHERE)
                }
                onCentre={(x, y) => {
                  if (wholeLayout === layout) {
                    view.setView({ x: view.size.w / 2 - x * k, y: view.size.h / 2 - y * k, k });
                    return;
                  }
                  const id = nearestCard(wholeLayout.boxes, x, y);
                  if (id) goTo(id);
                }}
              />
            ) : null}

            <CanvasZoom
              className="absolute right-6 bottom-6 z-10"
              value={t("orgChart.zoom.value", { value: Math.round(k * 100) })}
              zoomOutLabel={t("orgChart.zoom.out")}
              zoomInLabel={t("orgChart.zoom.in")}
              onZoomOut={() => view.zoomStep(-1)}
              onZoomIn={() => view.zoomStep(1)}
              canZoomOut={k > MIN_ZOOM + 1e-6}
              canZoomIn={k < MAX_ZOOM - 1e-6}
            />
          </>
        )}

        {!failure && !onlyYou ? (
          <div
            ref={tools}
            className="pointer-events-none absolute top-6 right-6 left-22 z-10 flex flex-wrap items-start gap-2 *:pointer-events-auto"
          >
            <ChoiceMenu<ChartBy>
              label={t("orgChart.chartBy.label")}
              align="start"
              value={chartBy}
              onChange={(v) => {
                setChartBy(v);
                pick(null);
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
                  <Icon icon={chartByIcon} size="sm" className="text-secondary" />
                  {t(`orgChart.chartBy.${chartBy}`)}
                  <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5 text-tertiary" />
                </button>
              }
            />
            {editing && !waiting ? (
              // Between its neighbours where there is room for it, else on a line of its own under them.
              <div className="pointer-events-none! order-last flex min-w-0 basis-full justify-center *:pointer-events-auto @min-[960px]:order-none @min-[960px]:flex-1">
                <CanvasBar
                  icon={<Icon icon={DragDropVerticalIcon} size="sm" />}
                  title={chartBy === "people" ? t("orgChart.edit.title") : t("orgChart.editDepartments.title")}
                  line={chartBy === "people" ? t("orgChart.edit.hint") : t("orgChart.editDepartments.hint")}
                  action={
                    <Button
                      type="button"
                      size="sm"
                      data-canvas-control
                      onClick={() => setEditing(false)}
                    >
                      {t("orgChart.edit.done")}
                    </Button>
                  }
                />
              </div>
            ) : null}
            {ready && teams.length > 0 ? (
              <div className="ml-auto">
                <TeamPicker
                  teams={teams}
                  shown={team}
                  onShow={(id) => router.replace(chartTeamHref(pathname, searchParams, id), { scroll: false })}
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
      <AddPersonModal open={addPersonOpen} onCloseAction={() => setAddPersonOpen(false)} />
    </OrganizationFrame>
  );
}

/** Above the card a department is held over: what letting go does. */
function DropWords({ box, children }: { box: Box | undefined; children: React.ReactNode }) {
  if (!box) return null;
  return (
    <span
      className="pointer-events-none absolute z-20 flex h-6 -translate-x-1/2 -translate-y-full items-center gap-1.5 rounded-pill bg-card px-3 text-hint font-semibold whitespace-nowrap text-accent-text shadow-card"
      style={{ left: box.x + box.w / 2, top: box.y - 8 }}
    >
      <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5" />
      {children}
    </span>
  );
}

/** Four cards where the chart will be, shimmering. */
function ChartSkeleton({ label }: { label: string }) {
  const card = (
    <div className="flex h-30 w-60 flex-col gap-3 rounded-card border border-divider bg-card p-4">
      <div className="flex items-center gap-2.5">
        <Skeleton className="size-8 rounded-pill" />
        <Skeleton className="h-3.5 w-28" />
      </div>
      <Skeleton className="h-3 w-36" />
      <Skeleton className="h-3 w-24" />
    </div>
  );
  return (
    <div
      role="status"
      aria-label={label}
      className="absolute inset-x-0 top-22 flex flex-col items-center gap-16"
    >
      {card}
      <div className="flex gap-6">
        {card}
        {card}
        {card}
      </div>
    </div>
  );
}
