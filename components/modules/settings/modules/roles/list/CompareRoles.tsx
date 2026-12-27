"use client";

import * as React from "react";
import { closestCenter, DndContext } from "@dnd-kit/core";
import { arrayMove, horizontalListSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import { Add01Icon, Cancel01Icon, DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { Icon } from "@/components/desact/icon";
import { NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { useDragSensors, useDragWords } from "@/components/modules/settings/modules/profileFields/SortableList";
import { SortableRow } from "@/components/utils/SortableRow";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { FloatingSaveBar } from "@/components/ui/FloatingSaveBar";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SavedElsewhere } from "@/components/modules/settings/shared/SettingsSheet";
import { messageForError } from "@/lib/errors/errorMessages";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { showSuccess } from "@/lib/errors/errorToast";
import type { Role } from "@/models/role/Role";
import { AccessBox } from "../grid/AccessBox";
import { GridBox } from "../grid/GridBox";
import { GridCell, GridGroup, GridLine, GridSheet } from "../grid/GridParts";
import { GridSkeleton } from "../grid/GridSkeleton";
import { ReviewDialog } from "../grid/ReviewDialog";
import { effectiveIn, mutedIn, otherOf, type AccessDraft } from "../grid/draft";
import { columnsOf, GRID_ROWS, GROUP_ICON, GROUPS, type GridRow, type GroupId, type PlainColumn } from "../grid/rows";
import { LedTeams, useGridWords } from "../grid/useGridWords";
import { useRoleAccessGrid, type RoleGrid } from "../page/useRoleGrid";
import { useRoleRights } from "../page/useRoleRights";
import { rolesInOrder } from "../utils/roleOrder";

const MOST = 4;
const tracksFor = (roles: number) => `minmax(200px,1fr) repeat(${roles},170px)`;
/** From the most people to the fewest: a cell says the widest it reaches. */
const WIDEST_FIRST: readonly PlainColumn[] = ["company", "department", "team", "reports", "own"];
type Shown = Record<string, RoleGrid<AccessDraft>>;

/** Up to four roles beside each other, a row a thing. A cell says the widest reach and changes it in place. */
export const CompareRoles: React.FC<{ roles: Role[] }> = ({ roles }) => {
  const offered = React.useMemo(() => rolesInOrder(roles.filter((role) => !role.archived)), [roles]);
  const [picked, setPicked] = React.useState<string[]>(() => {
    const [owner, ...rest] = offered;
    return [...rest.slice(0, MOST - 1), owner].filter(Boolean).map((role) => role.id);
  });
  const [grids, setGrids] = React.useState<Shown>({});
  const report = React.useCallback((id: string, grid: RoleGrid<AccessDraft>) => {
    setGrids((before) => (before[id] === grid ? before : { ...before, [id]: grid }));
  }, []);
  const compared = picked.flatMap((id) => offered.find((role) => role.id === id) ?? []);
  const everyone = roles.find((role) => role.isDefault);
  return (
    <>
      {/* Every role that was ever picked stays read: a change to one that was taken out is still there to save. */}
      {offered.filter((role) => picked.includes(role.id) || grids[role.id]?.dirty).map((role) => (
        <Reader key={role.id} role={role} everyone={everyone} onGrid={report} />
      ))}
      <Compared compared={compared} offered={offered} grids={grids} onPick={setPicked} />
    </>
  );
};

/** Holds one role's draft; a hook per role, and how many roles there are changes. */
const Reader: React.FC<{ role: Role; everyone?: Role; onGrid: (id: string, grid: RoleGrid<AccessDraft>) => void }> = ({ role, everyone, onGrid }) => {
  const grid = useRoleAccessGrid(role, everyone);
  const latest = React.useRef(grid);
  latest.current = grid;
  const { saved, draft, base, ready, error, dirty, saving, saveError, savedElsewhere } = grid;
  React.useEffect(() => {
    onGrid(role.id, latest.current);
  }, [onGrid, role.id, saved, draft, base, ready, error, dirty, saving, saveError, savedElsewhere]);
  return null;
};

const Compared: React.FC<{ compared: Role[]; offered: Role[]; grids: Shown; onPick: (ids: string[]) => void }> = ({ compared, offered, grids, onPick }) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  const rights = useRoleRights();
  const sensors = useDragSensors();
  const dragWords = useDragWords((id) => compared.find((role) => role.id === id)?.name);
  const [view, setView] = React.useState<"all" | "differences">("all");
  const [query, setQuery] = React.useState("");
  const [folded, setFolded] = React.useState<ReadonlySet<GroupId>>(new Set());
  const [reviewing, setReviewing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const changed = offered.filter((role) => grids[role.id]?.dirty);
  const guard = useUnsavedChangesGuard(changed.length > 0);
  const failed = compared.map((role) => grids[role.id]).find((grid) => grid?.error);
  if (failed) return <ErrorState error={failed.error} onRetry={failed.retry} />;
  if (compared.some((role) => !grids[role.id]?.ready)) return <GridSkeleton columns={compared.length} className="max-w-[1160px]" />;

  const word = query.trim().toLocaleLowerCase();
  const says = (row: GridRow, role: Role) => {
    const { draft, base } = grids[role.id];
    return JSON.stringify(row.mute
      ? mutedIn(draft)
      : columnsOf(row).map((column) => (column === "other" ? otherOf(draft, row) : effectiveIn(draft, base, row, column))));
  };
  const rows = GRID_ROWS.filter((row) =>
    (!word || [words.label(row.id), words.about(row.id) ?? ""].some((text) => text.toLocaleLowerCase().includes(word)))
    && (view === "all" || new Set(compared.map((role) => says(row, role))).size > 1));
  const left = offered.filter((role) => !compared.includes(role));

  const save = async () => {
    setSaving(true);
    setError(null);
    // One after another: a refusal stops there and says whose it was; what was saved stays saved.
    for (const role of changed) {
      try {
        await grids[role.id].save();
      } catch (refusal) {
        // Said above the grid, where what is about to be saved can be read again.
        if (isSavedElsewhere(refusal)) {
          setSaving(false);
          setReviewing(false);
          return;
        }
        setError(`${t("review.savedPart", { role: role.name })}: ${messageForError(refusal)}`);
        setSaving(false);
        return;
      }
    }
    setSaving(false);
    setReviewing(false);
    showSuccess(t(changed.length > 1 ? "review.savedMany" : "review.saved"));
  };

  return (
    <>
      {changed.some((role) => grids[role.id].savedElsewhere) && <SavedElsewhere className="max-w-[1160px]" />}
      <DndContext
        accessibility={dragWords}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (!over || active.id === over.id) return;
          const ids = compared.map((role) => role.id);
          onPick(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
        }}
      >
        <SortableContext items={compared.map((role) => role.id)} strategy={horizontalListSortingStrategy}>
          <GridSheet
            find={t("compare.find")}
            query={query}
            onQuery={setQuery}
            tracks={tracksFor(compared.length)}
            minWidth={320 + compared.length * 188}
            className="max-w-[1160px]"
            tools={
              <>
                <SegmentedControl
                  fill={false}
                  aria-label={t("tabs.compare")}
                  value={view}
                  onChange={setView}
                  options={[{ value: "all", label: t("compare.all") }, { value: "differences", label: t("compare.differences") }]}
                />
                <span className="text-label font-normal text-secondary">{t("compare.upTo", { count: MOST })}</span>
                {compared.length < MOST && left.length > 0 && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="secondary" size="sm" className="rounded-pill border-dashed">
                        <Icon icon={Add01Icon} size="sm" />
                        {t("compare.add")}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto">
                      {left.map((role) => (
                        <DropdownMenuItem key={role.id} onSelect={() => onPick([...compared.map((one) => one.id), role.id])}>{role.name}</DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </>
            }
            head={compared.map((role) => (
              <SortableRow key={role.id} id={role.id}>
                {(sortable) => (
                  <span ref={sortable.setNodeRef} style={sortable.style} role="columnheader" className="flex min-w-0 items-center justify-center gap-2">
                    <button
                      type="button"
                      {...sortable.attributes}
                      {...sortable.listeners}
                      aria-label={t("compare.move", { role: role.name })}
                      className="flex size-4 shrink-0 cursor-grab touch-none items-center justify-center rounded-glyph text-tertiary outline-none focus-visible:shadow-focus"
                    >
                      <Icon icon={DragDropVerticalIcon} size="sm" />
                    </button>
                    <span className="flex min-w-0 flex-col text-center">
                      <span className="truncate text-body font-semibold text-primary">{role.name}</span>
                      <span className="text-hint text-secondary">{t("compare.people", { count: role.userCount ?? 0 })}</span>
                    </span>
                    {compared.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("compare.remove", { role: role.name })}
                        onClick={() => onPick(compared.filter((one) => one !== role).map((one) => one.id))}
                      >
                        <Icon icon={Cancel01Icon} size="sm" />
                      </Button>
                    )}
                  </span>
                )}
              </SortableRow>
            ))}
            instead={rows.length === 0 && (
              <div className="border-t border-divider">
                <NoResults
                  title={word ? t("grid.nothing", { query: query.trim() }) : t("compare.same")}
                  hint={word ? t("grid.nothingHint") : t("compare.sameHint")}
                />
              </div>
            )}
          >
            {GROUPS.map((group) => {
              const mine = rows.filter((row) => row.group === group);
              if (mine.length === 0) return null;
              const title = t(`groups.${group}`);
              const shut = !word && folded.has(group);
              return (
                <GridGroup
                  key={group}
                  icon={GROUP_ICON[group]}
                  title={title}
                  folded={shut}
                  foldLabel={t(shut ? "grid.unfold" : "grid.fold", { group: title })}
                  onFold={() => setFolded((before) => {
                    const next = new Set(before);
                    if (!next.delete(group)) next.add(group);
                    return next;
                  })}
                >
                  {mine.map((row, at) => (
                    <GridLine key={row.id} label={words.label(row.id)} first={at === 0}>
                      {compared.map((role) => (
                        <GridCell key={role.id}>
                          <LedTeams.Provider value={role.isTeamLead}>
                            <Cell row={row} role={role} grid={grids[role.id]} readOnly={!rights.mayChange(role)} />
                          </LedTeams.Provider>
                        </GridCell>
                      ))}
                    </GridLine>
                  ))}
                </GridGroup>
              );
            })}
          </GridSheet>
        </SortableContext>
      </DndContext>
      {changed.length > 0 && (
        <FloatingSaveBar
          label={t("tabs.compare")}
          changeCount={changed.reduce((sum, role) => sum + grids[role.id].changes, 0)}
          isSaving={saving}
          onCancel={() => changed.forEach((role) => grids[role.id].drop())}
          onSave={() => setReviewing(true)}
        />
      )}
      {reviewing && changed.length > 0 && (
        <ReviewDialog
          title={changed.length === 1 ? t("review.title", { role: changed[0].name }) : t("review.titleMany", { count: changed.length })}
          parts={changed.map((role) => ({ id: role.id, name: role.name, people: role.userCount, lines: grids[role.id].lines() }))}
          saving={saving}
          error={error}
          onKeep={() => {
            setReviewing(false);
            setError(null);
          }}
          onSave={() => void save()}
        />
      )}
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={() => setReviewing(true)}
        changes={changed.reduce((sum, role) => sum + grids[role.id].changes, 0)}
      />
    </>
  );
};

const Cell: React.FC<{ row: GridRow; role: Role; grid: RoleGrid<AccessDraft>; readOnly: boolean }> = ({ row, role, grid, readOnly }) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  const { draft, saved, base } = grid;
  const label = (level: string) => t("compare.box", { role: role.name, row: words.label(row.id), level });
  if (role.systemOwner) return <GridBox name={label(t("levels.everything"))} tone="given" text={t("levels.everything")} fixed />;
  const has = columnsOf(row);
  const column = WIDEST_FIRST.find((one) => has.includes(one) && effectiveIn(draft, base, row, one).level > 0) ?? "company";
  const box = effectiveIn(draft, base, row, column);
  const other = row.people ? words.otherLevels(row, otherOf(draft, row)) : "";
  const level = words.box(row, column, box);
  const text = row.mute
    ? undefined
    : level && box.level > 0
      ? row.people ? t("compare.cell", { whose: words.shortWhose(column), level: level.toLocaleLowerCase() }) : level
      : other ? t("compare.cell", { whose: t("short.other"), level: other.toLocaleLowerCase() }) : level;
  return (
    <AccessBox
      row={row}
      column={column}
      draft={draft}
      saved={saved}
      base={base}
      readOnly={readOnly}
      admin={role.isAdmin}
      onChange={grid.change}
      heading={row.people ? words.whose(column) : undefined}
      name={label((row.mute ? words.muted(draft) : text) ?? t("levels.none"))}
      text={text}
    />
  );
};
