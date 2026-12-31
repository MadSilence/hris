"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
} from "@dnd-kit/core";
import { Building03Icon, Download01Icon, DragDropVerticalIcon, HierarchySquare01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useDepartmentTree } from "@/components/modules/settings/modules/departments/hooks/useDepartmentTree/useDepartmentTree";
import { useDragWords } from "@/components/modules/settings/modules/profileFields/SortableList";
import { useMoveDepartment } from "@/components/modules/settings/modules/departments/hooks/useMoveDepartment/useMoveDepartment";
import { ARCHIVED_END_WIDTH, ArchivedRow, useArchivedColumns } from "@/components/modules/settings/shared/ArchivedItems";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { ExportOrgTreeModal } from "@/components/modules/settings/shared/ExportOrgTreeModal";
import {
  SettingsCell,
  SettingsList,
  SettingsLoadError,
  SettingsPage,
} from "@/components/ui/SettingsSheet";
import { useRefreshUnits } from "@/components/modules/settings/shared/unitLifecycle";
import { useUnarchiveWithUndo } from "@/components/modules/archive";
import { useArchivedView } from "@/components/utils/useViewInAddress";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { canAccess } from "@/models/access";
import type { UnitRestoreConsequences } from "@/models/archive";
import { AddDepartmentDialog } from "./AddDepartmentDialog";
import {
  canGoInside,
  DepartmentRow,
  DEPARTMENTS_HREF,
  flatten,
  liveTree,
  treeRows,
  useDepartmentColumns,
  withBack,
} from "./tree";

/** Under the pointer; from the keyboard there is no pointer, so what the dragged row covers. */
const underPointer: CollisionDetection = (args) =>
  args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args);

/** Settings › Departments: the nested list, and the edit mode that rearranges it. */
export default function DepartmentsContainer() {
  const t = useTranslations("structure.departments");
  const tCommon = useTranslations("common");
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "ORG.DEPARTMENT", action: "EDIT" });
  const seesChart = canAccess({ access, resource: "PEOPLE.PROFILE", action: "VIEW" });
  const tree = useDepartmentTree(true);
  const move = useMoveDepartment();
  const columns = useDepartmentColumns();
  const [query, setQuery] = React.useState("");
  const [folds, setFolds] = React.useState<ReadonlySet<string> | null>(null);
  const [showingArchived, setShowingArchived] = useArchivedView();
  const archivedColumns = useArchivedColumns();
  const refresh = useRefreshUnits("departments");
  const unarchive = useUnarchiveWithUndo<UnitRestoreConsequences>({
    kind: "DEPARTMENT_UNARCHIVE",
    resource: "departments",
    invalidate: () => refresh(),
    // Where it was: what is archived above it comes back too. Its own page offers another place.
    body: () => ({ restoreUnitIds: [], placement: "RESTORE_PARENTS" }),
  });
  const [editing, setEditing] = React.useState(false);
  const [adding, setAdding] = React.useState<{ parentId: string | null } | null>(null);
  const [exporting, setExporting] = React.useState(false);
  const [dragged, setDragged] = React.useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  );

  const nodes = React.useMemo(() => withBack(tree.data ?? [], unarchive.back), [tree.data, unarchive.back]);
  const all = React.useMemo(() => flatten(nodes), [nodes]);
  const live = React.useMemo(() => liveTree(nodes), [nodes]);

  const nameOf = (id: string) => all.find((one) => one.id === id)?.name ?? "";
  const dragWords = useDragWords(nameOf);

  if (tree.isError && !tree.data) return <SettingsLoadError error={tree.error} onRetry={() => void tree.refetch()} />;

  // Until somebody folds a row, the first level is open.
  const open = folds ?? new Set(live.map((one) => one.id));
  const unfold = (id: string) => setFolds(new Set([...open, id]));
  const toggle = (id: string) => {
    const next = new Set(open);
    if (!next.delete(id)) next.add(id);
    setFolds(next);
  };

  const words = query.trim();
  const rows = treeRows(live, open, editing ? "" : words);
  const gone = all.filter((one) => one.status === "ARCHIVED");
  const goneFound = gone.filter((one) => one.name.toLowerCase().includes(words.toLowerCase()));
  const nothingYet = tree.data !== undefined && live.length === 0;

  const drop = (id: string, parentId: string) => {
    if (!canGoInside(live, id, parentId)) return;
    // Awaited, not given callbacks: those are kept only for the last of several quick moves.
    move.mutateAsync({ id, parentId }).then(() => {
      setFolds((now) => new Set([...(now ?? open), parentId]));
      showSuccess(t("list.moved", { name: nameOf(id), parent: nameOf(parentId) }));
    }, showError);
  };

  const add = canEdit && (
    <Button type="button" glyph="add" onClick={() => setAdding({ parentId: null })}>{t("create.title")}</Button>
  );

  return (
    <SettingsPage
      title={t("page.title")}
      action={
        !nothingYet && (
          <>
            {seesChart && !editing && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button asChild size="icon" variant="secondary">
                    <Link href="/organization/chart?view=departments" aria-label={t("list.openChart")}>
                      <Icon icon={HierarchySquare01Icon} size="sm" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("list.openChart")}</TooltipContent>
              </Tooltip>
            )}
            {canEdit && (
              <Button type="button" size="icon" variant="secondary" aria-label={t("container.export")} onClick={() => setExporting(true)}>
                <Icon icon={Download01Icon} size="sm" />
              </Button>
            )}
            {add}
          </>
        )
      }
    >
      <DndContext
        accessibility={{
          ...dragWords,
          // Here a row goes inside the one it is over, not in its place.
          announcements: {
            ...dragWords.announcements,
            onDragOver: ({ active, over }) =>
              over && over.id !== active.id ? t("list.dragOver", { name: nameOf(String(active.id)), parent: nameOf(String(over.id)) }) : undefined,
            onDragEnd: ({ active, over }) =>
              over && over.id !== active.id ? undefined : dragWords.announcements.onDragCancel({ active, over }),
          },
        }}
        sensors={sensors}
        collisionDetection={underPointer}
        onDragStart={({ active }) => setDragged(String(active.id))}
        onDragCancel={() => setDragged(null)}
        onDragEnd={({ active, over }) => {
          setDragged(null);
          if (over) drop(String(active.id), String(over.id));
        }}
      >
        <SettingsList
          find={t("list.find")}
          query={query}
          onQuery={setQuery}
          bar={
            editing ? (
              <div className="flex h-[72px] items-center gap-3.5 px-[34px]">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
                  <Icon icon={DragDropVerticalIcon} size="sm" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-body font-semibold text-primary">{t("list.editing")}</h2>
                  <p className="text-label font-normal text-secondary">{t("list.editingHint")}</p>
                </div>
                <Button type="button" size="sm" onClick={() => setEditing(false)}>{tCommon("actions.done")}</Button>
              </div>
            ) : undefined
          }
          tools={
            <>
              <ArchivedToggle count={tree.data && gone.length} showingArchived={showingArchived} onChange={setShowingArchived} />
              {canEdit && live.length > 0 && !showingArchived && (
                <Button type="button" size="sm" variant="secondary" onClick={() => { setQuery(""); setEditing(true); }}>
                  <Icon icon={PencilEdit02Icon} size="sm" />
                  {tCommon("actions.edit")}
                </Button>
              )}
            </>
          }
          columns={showingArchived ? archivedColumns(t("list.department"), t("list.wasIn")) : columns}
          endWidth={showingArchived ? ARCHIVED_END_WIDTH : undefined}
          className="max-w-[1060px]"
          nested={!showingArchived}
          view={[...open].join()}
          loading={tree.data === undefined}
          nothingFound={showingArchived ? words !== "" && goneFound.length === 0 : !nothingYet && words !== "" && rows.length === 0}
          empty={
            nothingYet && !showingArchived && (
              <div className="border-t border-divider py-12">
                <EmptyState scene="team-and-org" title={t(gone.length > 0 ? "list.allArchivedTitle" : "list.emptyTitle")} description={gone.length > 0 ? tCommon("emptyState.allArchived") : t("list.emptyDescription")} action={add} />
              </div>
            )
          }
        >
          {showingArchived ? goneFound.map((one) => (
            <ArchivedRow
              key={one.id}
              item={{ ...one, href: `${DEPARTMENTS_HREF}/${one.id}`, onUnarchive: canEdit ? () => void unarchive.start(one) : undefined }}
              busy={unarchive.busy}
            >
              <SettingsCell>{one.parentId ? nameOf(one.parentId) : <span className="text-tertiary">—</span>}</SettingsCell>
            </ArchivedRow>
          )) : rows.map((row) => (
            <DepartmentRow
              key={row.node.id}
              row={row}
              onToggle={editing || words === "" ? toggle : undefined}
              query={editing ? "" : words}
              editing={
                editing
                  ? {
                      onAddInside: (parentId) => setAdding({ parentId }),
                      allowed: dragged && dragged !== row.node.id ? canGoInside(live, dragged, row.node.id) : null,
                    }
                  : undefined
              }
            />
          ))}
        </SettingsList>
        <DragOverlay dropAnimation={null}>
          {dragged && (
            <span className="inline-flex h-10 items-center gap-2 rounded-control border border-divider bg-card px-3 text-body font-medium text-primary shadow-drag">
              <Icon icon={Building03Icon} size="sm" className="text-accent-text" />
              {nameOf(dragged)}
            </span>
          )}
        </DragOverlay>
      </DndContext>

      {adding && (
        <AddDepartmentDialog
          tree={live}
          parentId={adding.parentId}
          onClose={() => setAdding(null)}
          onAdded={(parentId) => parentId && unfold(parentId)}
        />
      )}
      <ExportOrgTreeModal
        isOpen={exporting}
        onClose={() => setExporting(false)}
        kind="department"
        nodes={treeRows(live, new Set(all.map((one) => one.id))).map(({ node, depth, inside }) => ({
          id: node.id,
          name: node.name,
          depth,
          directSubNodes: inside,
          memberCount: node.memberCount,
          totalPeople: node.totalPeople,
        }))}
        buildExportUrl={(id) => `/api/departments/${id}/export`}
      />
    </SettingsPage>
  );
}
