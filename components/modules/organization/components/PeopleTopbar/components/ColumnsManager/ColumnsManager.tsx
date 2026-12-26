"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { DragDropVerticalIcon, LockIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { SearchBox } from "@/components/ui/SearchBox";
import { Checkbox } from "@/components/desact/checkbox";

import { ReorderableList } from "@/components/utils/ReorderableList/ReorderableList";
import type { SortableApi } from "@/components/utils/SortableRow";
import type { ColumnItem } from "@/models/userTable";
import { Illustration } from "@/components/illustrations";
import {
  reorderChecked,
  toggleColumn,
} from "@/components/modules/organization/components/PeopleTopbar/components/ColumnsManager/columnOrder";

type RowRenderer = (item: ColumnItem, sortable?: SortableApi) => React.ReactNode;
const RenderRow = createContext<RowRenderer>(() => null);

/** One row component for good: a new one each render would remount the rows and drop a drag mid-way. */
function ColumnRow({ item, sortable }: { item: ColumnItem; sortable: SortableApi }) {
  return <>{useContext(RenderRow)(item, sortable)}</>;
}

type ColumnsManagerProps = {
  columns: ColumnItem[];
  onChange: (next: ColumnItem[]) => void;
  pinnedId?: string;
};

/**
 * Columns: a popover with a handle, a checkbox and the name per row; **Name is always on**, a lock where its handle
 * would be, and a search field for a company with many attributes. Chosen columns sit at the top, in the table's
 * order, and only they can be dragged: order means nothing for a column that is not shown.
 */
export const ColumnsManager: React.FC<ColumnsManagerProps> = ({ columns, onChange, pinnedId }) => {
  const t = useTranslations("organization");
  const [q, setQ] = useState("");

  const toggle = (id: string, checked: boolean) =>
    onChange(toggleColumn(columns, id, checked, pinnedId));

  const reorder = (orderedIds: string[]) =>
    onChange(reorderChecked(columns, orderedIds, pinnedId));

  const query = q.trim().toLowerCase();
  const matches = (c: ColumnItem) => !query || c.label.toLowerCase().includes(query);

  const { pinned, draggable, hidden } = useMemo(() => {
    const shown = columns.filter((c) => c.checked);
    return {
      pinned: shown.filter((c) => c.id === pinnedId),
      draggable: shown.filter((c) => c.id !== pinnedId),
      hidden: columns.filter((c) => !c.checked),
    };
  }, [columns, pinnedId]);

  const visibleDraggable = draggable.filter(matches);
  const visibleHidden = hidden.filter(matches);
  const nothingFound = query && !pinned.some(matches) && !visibleDraggable.length && !visibleHidden.length;

  const renderRow = (item: ColumnItem, sortable?: SortableApi) => {
    const isPinned = item.id === pinnedId;

    return (
      <div
        ref={sortable?.setNodeRef}
        style={sortable?.style}
        className="flex h-8 items-center gap-2.5 rounded-control px-2.5 text-body hover:bg-row-hover"
      >
        {sortable ? (
          <button
            type="button"
            className="cursor-grab text-tertiary/50 hover:text-tertiary active:cursor-grabbing"
            aria-label={t("columns.dragToReorder", { name: item.label })}
            {...sortable.attributes}
            {...sortable.listeners}
          >
            <Icon icon={DragDropVerticalIcon} size="sm" />
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}

        <Checkbox
          checked={item.checked}
          disabled={isPinned}
          onCheckedChange={(v) => toggle(item.id, v === true)}
          aria-label={t("columns.toggle", { name: item.label })}
        />

        <span className="flex-1 truncate text-body text-primary" title={item.label}>
          {item.label}
        </span>
        {isPinned ? (
          <Icon icon={LockIcon} size="sm" className="size-3.5 shrink-0 text-tertiary" aria-label={t("columns.locked")} />
        ) : null}
      </div>
    );
  };

  return (
    <RenderRow.Provider value={renderRow}>
    <div className="flex w-full flex-col gap-1">
      <div className="px-2.5 pt-2 pb-1 text-hint font-medium text-tertiary">{t("columns.title")}</div>
      <div className="px-1">
        <SearchBox value={q} onChange={setQ} searchIn="fields" fullWidth aria-label={t("columns.search")} />
      </div>

      <div className="max-h-[320px] overflow-y-auto">
        {pinned.filter(matches).map((c) => (
          <React.Fragment key={c.id}>{renderRow(c)}</React.Fragment>
        ))}

        {/*
          * Dragging is disabled while searching: the list on screen is a subset, and dropping a row
          * inside it would reorder against neighbours the person cannot see.
          */}
        {query ? (
          visibleDraggable.map((c) => <React.Fragment key={c.id}>{renderRow(c)}</React.Fragment>)
        ) : (
          <ReorderableList<ColumnItem>
            items={draggable}
            getId={(c) => c.id}
            onReorder={reorder}
            RowComponent={ColumnRow}
          />
        )}

        {visibleHidden.length ? (
          <>
            <div className="mt-2 px-1 pb-1 pt-2 text-hint font-medium text-tertiary">
              {t("columns.available")}
            </div>
            {visibleHidden.map((c) => (
              <React.Fragment key={c.id}>{renderRow(c)}</React.Fragment>
            ))}
          </>
        ) : null}

        {nothingFound ? (
          <div className="flex flex-col items-center gap-2 px-2 py-6 text-center text-body text-tertiary">
            <Illustration scene="no-results-s" size="s" />
            {t("columns.noneFound")}
          </div>
        ) : null}
      </div>
    </div>
    </RenderRow.Provider>
  );
};

export default ColumnsManager;
