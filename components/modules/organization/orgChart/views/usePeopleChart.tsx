"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { UserRemove01Icon } from "@hugeicons/core-free-icons";

import { CanvasToolButton } from "@/components/ui/Canvas";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";

import type { ChartContent, ChartPlace } from "@/components/modules/organization/orgChart/canvas";
import { PersonFace } from "@/components/modules/organization/orgChart/components/CardParts";
import {
  PersonCard,
  personName,
  teamsOf,
} from "@/components/modules/organization/orgChart/components/PersonCard";
import { TeamLine, TeamPicker } from "@/components/modules/organization/orgChart/components/TeamOnChart";
import { ORG_CHART_QK } from "@/components/modules/organization/orgChart/hooks/useOrgChart";
import { useOrgChartUnits } from "@/components/modules/organization/orgChart/hooks/useOrgChartUnits";
import { pathTo, type LayoutTree } from "@/components/modules/organization/orgChart/layout/orgLayout";
import {
  buildOrgForest,
  canBeManagerOf,
  canLoseManager,
  descendantsOf,
  type OrgTreeNode,
} from "@/components/modules/organization/orgChart/utils/buildOrgTree";
import { CARD_H, CARD_W, personCardSize } from "@/components/modules/organization/orgChart/utils/cardSize";
import { branchSizes } from "@/components/modules/organization/orgChart/utils/chartFit";
import { CHART_TEAM_PARAM, chartTeamHref } from "@/components/modules/organization/orgChart/utils/chartView";
import { useHint } from "@/components/modules/hints";
import { compareNames } from "@/lib/compareNames";

const toTree = (n: OrgTreeNode): LayoutTree => ({ id: n.id, children: n.children.map(toTree) });

/** The people with every manager change held with Undo already made; the chart's own data catches up once it is applied. */
function useMovedPeople(users: OrgChartUser[] | undefined) {
  const [moved, setMoved] = useState<ReadonlyMap<string, string | null>>(new Map());
  useEffect(() => {
    if (!users) return;
    setMoved((prev) => {
      const left = [...prev].filter(([id, managerId]) => (users.find((u) => u.id === id)?.managerId ?? null) !== managerId);
      return left.length === prev.size ? prev : new Map(left);
    });
  }, [users]);
  const shown = useMemo(
    () =>
      moved.size === 0
        ? users
        : users?.map((u) => (moved.has(u.id) ? { ...u, managerId: moved.get(u.id) ?? null, managerHidden: false } : u)),
    [users, moved],
  );
  return { shown, setMoved };
}

/** The chart by people: who reports to whom, a team lit up on it, and a manager changed by the card or by hand. */
export function usePeopleChart({
  users,
  meId,
  place,
  isShown,
}: {
  users: OrgChartUser[] | undefined;
  meId: string | null | undefined;
  place: ChartPlace;
  isShown: boolean;
}): ChartContent {
  const t = useTranslations("organization");
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { picked, pick, setPicked, setPending, unfold } = place;

  const { shown, setMoved } = useMovedPeople(users);
  const forest = useMemo(() => buildOrgForest(shown ?? []), [shown]);
  const trees = useMemo(() => forest.trees.map(toTree), [forest]);
  const group = useMemo(() => forest.noManager.map((u) => u.id), [forest]);
  const branchSize = useMemo(() => branchSizes(trees), [trees]);
  const me = meId ? forest.byId.get(meId) : undefined;

  const teamUnits = useOrgChartUnits(isShown ? "TEAM" : null);
  // Teams whose people the reader may not see have nobody to light up.
  const teams = useMemo(
    () =>
      (teamUnits.data ?? [])
        .filter((one) => one.people.length > 0)
        .sort((a, b) => compareNames(a.name, b.name)),
    [teamUnits.data],
  );
  const teamId = searchParams.get(CHART_TEAM_PARAM);
  const team = teams.find((one) => one.id === teamId) ?? null;
  const lit = useMemo(() => (team ? { id: team.id, cards: new Set(team.people) } : null), [team]);
  const teamMembers = useMemo(
    () =>
      [...(lit?.cards ?? [])]
        .map((id) => forest.byId.get(id))
        .filter((u): u is OrgChartUser => Boolean(u))
        .sort((a, b) => compareNames(personName(a), personName(b))),
    [lit, forest],
  );

  const size = useCallback(
    (id: string) => {
      const u = forest.byId.get(id);
      return u ? personCardSize(personName(u)) : { w: CARD_W, h: CARD_H };
    },
    [forest],
  );

  const findMe = () => {
    if (!me) return;
    unfold(pathTo(trees, me.id).slice(0, -1));
    pick(me.id);
    // At 100 %: highlighting a card the reader cannot read at a far zoom finds nothing.
    setPending({ kind: "centre", id: me.id, zoom: 1 });
  };

  const changeManager = async (userId: string, managerId: string | null) => {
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
    unfold([...pathTo(trees, managerId), managerId]);
    setPicked({ id: userId, changing: false });
    setPending({ kind: "centre", id: userId });
  };

  const candidates = useMemo(() => {
    if (!picked?.changing) return [];
    const below = descendantsOf(forest, picked.id);
    return [...forest.byId.values()]
      .filter((u) => u.id !== picked.id && !below.has(u.id))
      .sort((a, b) => compareNames(personName(a), personName(b)));
  }, [forest, picked]);

  const findHint = useHint("find-me", isShown && Boolean(me));
  const mayMoveSomebody = useMemo(() => (users ?? []).some((u) => u.canChangeManager), [users]);

  return {
    by: "people",
    trees,
    group,
    size,
    // The whole branch, so a folded card says how many stand behind it.
    foldCount: (id, children) => branchSize.get(id) ?? children,
    focusId: searchParams.get("person"),
    lit,
    card: (id, { look, picked: isPicked, grip, fold }) => {
      const user = forest.byId.get(id);
      if (!user) return null;
      return (
        <PersonCard
          user={user}
          isYou={id === meId}
          look={look}
          grip={grip}
          fold={fold}
          onPick={() => pick(id)}
          picked={
            isPicked
              ? {
                  mode: picked?.changing ? "change" : "default",
                  manager: user.managerId ? (forest.byId.get(user.managerId) ?? null) : null,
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
      );
    },
    dragged: (id) => {
      const user = forest.byId.get(id);
      return user ? <PersonCard user={user} isYou={id === meId} look="dragging" grip /> : null;
    },
    imageCard: (id) => {
      const u = forest.byId.get(id);
      if (!u) return null;
      return {
        title: personName(u),
        lines: [u.jobName ?? "", [u.department?.name, teamsOf(u)].filter(Boolean).join(" · ")],
      };
    },
    finder: me ? (
      <CanvasToolButton label={t("orgChart.rail.findMe")} onClick={findMe}>
        <span {...findHint} className="contents">
          <PersonFace name={personName(me)} avatarUrl={me.avatarUrl} className="size-7" />
        </span>
      </CanvasToolButton>
    ) : null,
    tool:
      users && teams.length > 0 ? (
        <TeamPicker
          teams={teams}
          shown={team}
          onShow={(id) => router.replace(chartTeamHref(pathname, searchParams, id), { scroll: false })}
        />
      ) : null,
    footer: team ? (
      <TeamLine
        team={team}
        members={teamMembers}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2"
      />
    ) : null,
    editing: {
      allowed: mayMoveSomebody,
      toolLabel: t("orgChart.rail.edit"),
      title: t("orgChart.edit.title"),
      hint: t("orgChart.edit.hint"),
      movable: (id) => Boolean(forest.byId.get(id)?.canChangeManager),
      isTop: (overId, inGroup) => overId === null && inGroup,
      canPut: (id, underId) =>
        underId === null
          ? canLoseManager(forest.byId.get(id))
          : forest.byId.has(underId) && canBeManagerOf(forest, id, underId),
      put: (id, underId) => void changeManager(id, underId),
      targetLook: "target",
      words: null,
      place: {
        icon: UserRemove01Icon,
        iconSize: "md",
        label: t("orgChart.edit.dropToRemove"),
        shownFor: () => true,
        className: "bottom-6 left-1/2 h-14 -translate-x-1/2 px-6 text-body shadow-raised",
        idleClassName: "border-strong bg-card text-secondary",
      },
    },
  };
}
