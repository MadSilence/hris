"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AddConditionButton, ConditionGroup } from "@/components/audience/ConditionChrome";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import {
  addSubgroup,
  editRows,
  setJoiner,
  treeRows,
  type ConditionTree,
  type Joiner,
} from "./conditionTree";

export type RowSlot<R> = {
  row: R;
  autoOpen: boolean;
  onChange: (row: R) => void;
  onRemove: () => void;
};

/**
 * Between two conditions of a group: the And / Or switch, centred between hairlines. The group has one joiner, so only
 * the first gap carries the switch; the later gaps say the word.
 */
export const JoinerLine: React.FC<{ joiner: Joiner; onChange?: (joiner: Joiner) => void }> = ({ joiner, onChange }) => {
  const t = useTranslations("automationsSettings");
  return (
    <div className="flex items-center gap-2">
      <span className="h-px flex-1 bg-divider" />
      {onChange ? (
        <SegmentedControl
          options={[
            { value: "AND", label: t("conditions.and") },
            { value: "OR", label: t("conditions.or") },
          ]}
          value={joiner}
          onChange={onChange}
          aria-label={t("conditions.joiner")}
          size="window"
          fill={false}
        />
      ) : (
        <span className="text-hint text-tertiary">{joiner === "OR" ? t("conditions.orLower") : t("conditions.andLower")}</span>
      )}
      <span className="h-px flex-1 bg-divider" />
    </div>
  );
};

/**
 * The conditions of either builder as the design draws them: the outlined group with its And / Or, dashed groups inside
 * it with their own, "Add a condition" and "Add a group". The rows are the caller's; this keeps the shape. `setLocal`
 * holds a change that says nothing yet (a blank row just added); `commit` is one the caller writes.
 */
export function ConditionTreeEditor<R>({
  tree,
  setLocal,
  commit,
  blank,
  rowKey,
  picked,
  renderRow,
  allowGroups = true,
  initialOpen = null,
  onEmpty,
}: {
  tree: ConditionTree<R>;
  setLocal: (tree: ConditionTree<R>) => void;
  commit: (tree: ConditionTree<R>) => void;
  blank: () => R;
  rowKey: (row: R) => number;
  /** Whether a row has its field: until every row has one, no other is offered. */
  picked: (row: R) => boolean;
  renderRow: (slot: RowSlot<R>) => React.ReactNode;
  allowGroups?: boolean;
  initialOpen?: number | null;
  /** The last condition was removed. */
  onEmpty?: () => void;
}) {
  const t = useTranslations("automationsSettings");
  const [openRow, setOpenRow] = React.useState<number | null>(initialOpen);

  const rowCard = (groupId: number | null, row: R) =>
    renderRow({
      row,
      autoOpen: openRow === rowKey(row),
      onChange: (next) => commit(editRows(tree, groupId, (all) => all.map((r) => (rowKey(r) === rowKey(row) ? next : r)))),
      onRemove: () => {
        const next = editRows(tree, groupId, (all) => all.filter((r) => rowKey(r) !== rowKey(row)));
        commit(next);
        if (next.items.length === 0) onEmpty?.();
      },
    });

  const addRow = (groupId: number | null) => {
    const row = blank();
    setOpenRow(rowKey(row));
    setLocal(editRows(tree, groupId, (all) => [...all, row]));
  };
  const addGroup = () => {
    const row = blank();
    setOpenRow(rowKey(row));
    setLocal(addSubgroup(tree, row).tree);
  };
  const changeJoiner = (groupId: number | null, joiner: Joiner) => commit(setJoiner(tree, groupId, joiner));

  const canAdd = treeRows(tree).every(picked);

  return (
    <ConditionGroup>
      {tree.items.map((item, i) => (
        <React.Fragment key={item.kind === "row" ? `r${rowKey(item.row)}` : `g${item.group.id}`}>
          {i > 0 && <JoinerLine joiner={tree.joiner} onChange={i === 1 ? (j) => changeJoiner(null, j) : undefined} />}
          {item.kind === "row" ? (
            rowCard(null, item.row)
          ) : (
            <ConditionGroup nested>
              {item.group.rows.map((row, k) => (
                <React.Fragment key={rowKey(row)}>
                  {k > 0 && (
                    <JoinerLine
                      joiner={item.group.joiner}
                      onChange={k === 1 ? (j) => changeJoiner(item.group.id, j) : undefined}
                    />
                  )}
                  {rowCard(item.group.id, row)}
                </React.Fragment>
              ))}
              {canAdd && <AddConditionButton onClick={() => addRow(item.group.id)}>{t("conditions.add")}</AddConditionButton>}
            </ConditionGroup>
          )}
        </React.Fragment>
      ))}
      {canAdd && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <AddConditionButton onClick={() => addRow(null)}>{t("conditions.add")}</AddConditionButton>
          {allowGroups && <AddConditionButton onClick={addGroup}>{t("conditions.addGroup")}</AddConditionButton>}
        </div>
      )}
    </ConditionGroup>
  );
}
