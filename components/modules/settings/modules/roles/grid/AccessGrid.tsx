"use client";

import * as React from "react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { NoResults } from "@/components/feedback/EmptyState";
import { useUserFields } from "@/components/hooks/useUserFields";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { Role } from "@/models/role/Role";
import { AccessBox } from "./AccessBox";
import { addsTo, changedIn, everyoneHasSome, otherOf, setOther, type AccessDraft } from "@/models/role/grid/draft";
import { GridCell, GridFold, GridGroup, GridHead, GridKey, GridLine, GridSheet } from "./GridParts";
import { OtherBox, OtherPeopleDialog } from "./OtherPeople";
import { COLUMN_ICON, COLUMNS, columnsOf, GRID_ROWS, GROUP_ICON, GROUPS, type GridRow, type GroupId } from "@/models/role/grid/rows";
import { useFrozen } from "./useFrozen";
import { useGridWords } from "./useGridWords";

// Beside the AI panel the boxes narrow, so the whole grid stays in sight.
const BOX = "clamp(76px, 8cqw + 17px, 96px)";
const TRACKS = `minmax(150px,1fr) repeat(5,${BOX}) clamp(92px, 17.7cqw - 38px, 136px)`;
const PLAIN_TRACKS = `minmax(150px,1fr) repeat(5,${BOX})`;
type View = "can" | "everything";

/** Everything a role can do and to whom: a row a thing, a column whose. */
export const AccessGrid: React.FC<{
  role: Role;
  draft: AccessDraft;
  saved: AccessDraft;
  /** What an unsaved role came with: its rows are the role's own from the first look. */
  start?: AccessDraft;
  /** What everyone has, drawn grey. */
  base: AccessDraft;
  readOnly: boolean;
  /** Why nothing here can be changed. */
  note?: string;
  onChange: (draft: AccessDraft) => void;
}> = ({ role, draft, saved, start, base, readOnly, note, onChange }) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  const fields = useUserFields();
  const [view, setView] = React.useState<View>("can");
  const [query, setQuery] = React.useState("");
  const [folded, setFolded] = React.useState<ReadonlySet<GroupId>>(new Set());
  const [everyoneOpen, setEveryoneOpen] = React.useState<boolean | null>(null);
  const { listed, refilter } = useFrozen(saved, draft);
  const [other, setOtherRow] = React.useState<GridRow | null>(null);

  const word = query.trim().toLocaleLowerCase();
  const found = (row: GridRow) =>
    [words.label(row.id), words.about(row.id) ?? ""].some((text) => text.toLocaleLowerCase().includes(word));
  // The role everyone has, and the one that can do everything, have nobody else's rights beside their own.
  const whole = role.isDefault || role.systemOwner;
  const plain = role.systemOwner;
  const shownColumns = plain ? COLUMNS.filter((column) => column !== "other") : COLUMNS;
  const gives = (from: AccessDraft, row: GridRow) => addsTo(from, base, row) || (whole && everyoneHasSome(base, row));
  const added = GRID_ROWS.filter((row) => gives(draft, row)).length;
  const own = GRID_ROWS.filter((row) => gives(saved, row) || gives(listed, row) || (start !== undefined && gives(start, row)));
  const everyones = GRID_ROWS.filter((row) => !own.includes(row) && everyoneHasSome(base, row));
  const nothingYet = own.length === 0;
  const unfolded = everyoneOpen ?? nothingYet;
  // A search looks everywhere: what is not here is what somebody comes to find.
  const flat = word ? GRID_ROWS.filter(found) : own;

  const line = (row: GridRow, first: boolean) => {
    const columns = columnsOf(row);
    return (
      <GridLine key={row.id} label={words.label(row.id)} about={words.about(row.id)} first={first}>
        {shownColumns.map((column) => (
          <GridCell key={column}>
            {!columns.includes(column) ? null : column === "other" ? (
              <OtherBox
                row={row}
                other={otherOf(draft, row)}
                fields={fields.data}
                changed={changedIn(saved, draft, row, column)}
                fixed={readOnly && !otherOf(draft, row).some((segment) => segment?.filters.length)}
                onClick={() => setOtherRow(row)}
              />
            ) : (
              <AccessBox row={row} column={column} draft={draft} saved={saved} base={base} readOnly={readOnly} admin={role.isAdmin} whole={whole} plain={plain} onChange={onChange} />
            )}
          </GridCell>
        ))}
      </GridLine>
    );
  };

  return (
    <>
      <GridSheet
        find={t("grid.find")}
        query={query}
        onQuery={setQuery}
        tracks={plain ? PLAIN_TRACKS : TRACKS}
        minWidth={700}
        className="max-w-[1120px]"
        tools={
          <SegmentedControl<View>
            fill={false}
            size="pill"
            aria-label={t("grid.find")}
            value={view}
            onChange={(next) => {
              setView(next);
              refilter();
            }}
            options={[
              { value: "can", label: t("grid.can", { role: role.name }) },
              { value: "everything", label: t("grid.everything") },
            ]}
          />
        }
        note={note ?? (view === "can" && nothingYet && !word ? t("grid.nothingYet", { role: role.name }) : undefined)}
        noteIsHint={!note}
        head={shownColumns.map((column) => <GridHead key={column} icon={COLUMN_ICON[column]} label={words.whose(column)} />)}
        instead={word && flat.length === 0 && (
          <div className="border-t border-divider">
            <NoResults title={t("grid.nothing", { query: query.trim() })} hint={t("grid.nothingHint")} />
          </div>
        )}
        foot={word ? undefined : (
          <>
            {!plain && (
              <GridKey
                items={[
                  ...(whole ? [] : [{ id: "everyone", label: t("grid.key.everyone") } as const]),
                  { id: "adds", label: t("grid.key.adds", { role: role.name }) },
                  ...(readOnly ? [] : [{ id: "give", label: t("grid.key.give") } as const]),
                  { id: "chosen", label: t("grid.key.chosen") },
                ]}
              />
            )}
            {view === "can" && nothingYet ? (
              <Button type="button" variant="link" size="sm" className="ml-auto text-accent-text" onClick={() => setView("everything")}>
                {t("grid.showEverything")}
                <Icon icon={ArrowRight01Icon} size="sm" />
              </Button>
            ) : (
              <span className={plain ? undefined : "ml-auto"}>
                {t(view === "can" && everyones.length > 0 ? "grid.footMore" : "grid.foot", { count: added, total: GRID_ROWS.length })}
              </span>
            )}
          </>
        )}
      >
        {view === "can" || word ? (
          <>
            {flat.length > 0 && <div role="rowgroup" className="border-t border-divider">{flat.map((row, at) => line(row, at === 0))}</div>}
            {!word && everyones.length > 0 && (
              <GridFold
                label={t("grid.key.everyone")}
                count={everyones.length}
                foldLabel={t(unfolded ? "grid.foldEveryone" : "grid.unfoldEveryone")}
                open={unfolded}
                changed={everyones.some((row) => columnsOf(row).some((column) => changedIn(saved, draft, row, column)))}
                onToggle={() => setEveryoneOpen(!unfolded)}
              >
                {everyones.map((row, at) => line(row, at === 0))}
              </GridFold>
            )}
          </>
        ) : (
          GROUPS.map((group) => {
            const rows = GRID_ROWS.filter((row) => row.group === group);
            const title = t(`groups.${group}`);
            return (
              <GridGroup
                key={group}
                icon={GROUP_ICON[group]}
                title={title}
                count={t("grid.ofGroup", { count: rows.filter((row) => gives(draft, row) || everyoneHasSome(base, row)).length, total: rows.length })}
                folded={folded.has(group)}
                foldLabel={t(folded.has(group) ? "grid.unfold" : "grid.fold", { group: title })}
                onFold={() => setFolded((before) => {
                  const next = new Set(before);
                  if (!next.delete(group)) next.add(group);
                  return next;
                })}
              >
                {rows.map((row, at) => line(row, at === 0))}
              </GridGroup>
            );
          })
        )}
      </GridSheet>
      {other && (
        <OtherPeopleDialog
          row={other}
          value={otherOf(draft, other)}
          fields={fields.data}
          loadingFields={fields.isLoading}
          readOnly={readOnly}
          onClose={() => setOtherRow(null)}
          onDone={(value) => {
            onChange(setOther(draft, other, value));
            setOtherRow(null);
          }}
        />
      )}
    </>
  );
};
