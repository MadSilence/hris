"use client";

import { CanvasMessage } from "@/components/ui/Canvas";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { SidebarRightIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { useOrgChart } from "@/components/modules/organization/orgChart/hooks/useOrgChart/useOrgChart";
import { useSetManager } from "@/components/modules/organization/orgChart/hooks/useSetManager";
import { useInsertManagerAbove } from "@/components/modules/organization/orgChart/hooks/useInsertManagerAbove";
import { buildOrgForest, type OrgTreeNode } from "@/components/modules/organization/orgChart/utils/buildOrgTree";
import { UserDetailPanel } from "@/components/modules/organization/orgChart/components/UserDetailPanel/UserDetailPanel";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";
import { Illustration } from "@/components/illustrations";
import dynamic from "next/dynamic";

// The chart carries xyflow: loaded apart, so the page around it is not held back by it (HARDENING_PLAN 5.5).
const OrgChartCanvas = dynamic(
  () => import("@/components/modules/organization/orgChart/components/OrgChartCanvas").then((m) => m.OrgChartCanvas),
  { ssr: false },
);

export default function OrgChartContainer() {
  const t = useTranslations("organization");
  const { data: users = [], isLoading, error } = useOrgChart();
  const setManager = useSetManager();
  const insertManagerAbove = useInsertManagerAbove();
  const { access } = useAccess();
  const canReparent = canAccess({ access, resource: "PEOPLE.PROFILE", action: "EDIT" });

  const forest = useMemo(() => buildOrgForest(users), [users]);

  const descendants = useMemo(() => {
    const map = new Map<string, Set<string>>();
    const collect = (node: OrgTreeNode): Set<string> => {
      const set = new Set<string>();
      for (const child of node.children) {
        set.add(child.user.id);
        for (const d of collect(child)) set.add(d);
      }
      map.set(node.user.id, set);
      return set;
    };
    forest.roots.forEach(collect);
    return map;
  }, [forest]);

  const canDrop = useCallback(
    (userId: string, targetId: string) => {
      if (userId === targetId) return false;
      if (descendants.get(userId)?.has(targetId)) return false;
      const currentManagerId = forest.byId.get(userId)?.managerId ?? null;
      return currentManagerId !== targetId;
    },
    [descendants, forest],
  );

  const handleReparent = useCallback(
    (userId: string, targetId: string) => {
      if (!canDrop(userId, targetId)) return;
      setManager.mutate({ userId, managerId: targetId });
    },
    [canDrop, setManager],
  );

  // `?person=<id>` — "View in org chart" on a profile opens the chart with that person picked and centred.
  const focusId = useSearchParams().get("person");
  const [selectedId, setSelectedId] = useState<string | null>(focusId);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [panelOpen, setPanelOpen] = useState(true);
  const [recenterNonce, setRecenterNonce] = useState(0);

  const toggleCollapse = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleCanvasSelect = useCallback((id: string | null) => {
    setSelectedId(id);
    if (id) setPanelOpen(true);
  }, []);

  const handlePanelSelect = useCallback((id: string) => {
    setSelectedId(id);
    setPanelOpen(true);
    setRecenterNonce((n) => n + 1);
  }, []);

  // Centre once, when the chart has the person; after that the reader steers.
  const focused = useRef(false);
  useEffect(() => {
    if (focused.current || !focusId || !forest.byId.has(focusId)) return;
    focused.current = true;
    // A frame later, so the canvas's own fit-to-view on its first render does not undo the centring.
    requestAnimationFrame(() => setRecenterNonce((n) => n + 1));
  }, [focusId, forest]);

  const selectedUser = selectedId ? forest.byId.get(selectedId) ?? null : null;
  const manager =
    selectedUser?.managerId ? forest.byId.get(selectedUser.managerId) ?? null : null;
  const reports = selectedUser ? forest.reportsById.get(selectedUser.id) ?? [] : [];

  return (
    <div className="flex h-[76dvh] overflow-hidden rounded-popover border border-divider">
      <div className="relative min-w-0 flex-1 bg-subtle/40">
        {isLoading ? (
          <CanvasMessage>{t("orgChart.loading")}</CanvasMessage>
        ) : error ? (
          <CanvasMessage tone="error">{t("orgChart.loadFailed")}</CanvasMessage>
        ) : forest.roots.length === 0 ? (
          <CanvasMessage>
            <Illustration scene="team-and-org" className="mb-4" />
            <span>{t("orgChart.empty")}</span>
          </CanvasMessage>
        ) : (
          <OrgChartCanvas
            roots={forest.roots}
            collapsed={collapsed}
            selectedId={selectedId}
            onSelect={handleCanvasSelect}
            onToggleCollapse={toggleCollapse}
            recenterSignal={recenterNonce}
            canReparent={canReparent}
            canDrop={canDrop}
            onReparent={handleReparent}
          />
        )}

        {!panelOpen && !isLoading && !error && forest.roots.length > 0 && (
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            aria-label={t("orgChart.showPanel")}
            title={t("orgChart.showPanel")}
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-control border border-divider bg-card text-tertiary shadow-card transition-colors hover:text-primary"
          >
            <Icon icon={SidebarRightIcon} size="sm" />
          </button>
        )}

        {canReparent && !isLoading && !error && forest.roots.length > 0 && (
          <div className="pointer-events-none absolute bottom-4 left-4 z-10 rounded-control border border-divider bg-card/90 px-3 py-1.5 text-hint text-tertiary shadow-card">
            {t("orgChart.dragHint")}
          </div>
        )}
      </div>

      {panelOpen && (
        <div className="w-[360px] flex-none overflow-hidden border-l border-divider bg-card">
          {selectedUser ? (
            <UserDetailPanel
              key={selectedUser.id}
              user={selectedUser}
              manager={manager}
              reports={reports}
              onSelect={handlePanelSelect}
              onCollapse={() => setPanelOpen(false)}
              canEditManager={canReparent}
              isSavingManager={setManager.isPending || insertManagerAbove.isPending}
              onChangeManager={(managerId) =>
                setManager.mutate({ userId: selectedUser.id, managerId })
              }
              onInsertManagerAbove={(managerId) =>
                insertManagerAbove.mutate({ userId: selectedUser.id, managerId })
              }
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
              <p className="text-body font-medium text-secondary">{t("orgChart.noSelection.title")}</p>
              <p className="text-body text-tertiary">
                {t("orgChart.noSelection.description")}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

