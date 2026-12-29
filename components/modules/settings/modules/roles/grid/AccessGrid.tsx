"use client";

import * as React from "react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { NoResults } from "@/components/feedback/EmptyState";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { AccessBox } from "./AccessBox";
import { addsTo, changedIn, everyoneHasSome, otherOf, setOther, type AccessDraft } from "./draft";
import { GridCell, GridGroup, GridHead, GridLine, GridSheet } from "./GridParts";
import { OtherBox, OtherPeopleDialog } from "./OtherPeople";
import { COLUMN_ICON, COLUMNS, columnsOf, GRID_ROWS, GROUP_ICON, GROUPS, type GridRow, type GroupId } from "./rows";
import { useGridWords } from "./useGridWords";

const TRACKS = "minmax(200px,1fr) repeat(5,96px) 136px";
type View = "can" | "everything";

/** Everything a role can do and to whom: a row a thing, a column whose. */
export const AccessGrid: React.FC<{
  role: string;
  admin?: boolean;
  draft: AccessDraft;
  saved: AccessDraft;
  /** What everyone has, drawn grey. */
  base: AccessDraft;
  readOnly: boolean;
  /** Why nothing here can be changed. */
  note?: string;
  onChange: (draft: AccessDraft) => void;
}> = ({ role, admin, draft, saved, base, readOnly, note, onChange }) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  const fields = useUserFields();
  const [view, setView] = React.useState<View>("can");
  const [query, setQuery] = React.useState("");
  const [folded, setFolded] = React.useState<ReadonlySet<GroupId>>(new Set());
  const [other, setOtherRow] = React.useState<GridRow | null>(null);

  const word = query.trim().toLocaleLowerCase();
  const found = (row: GridRow) =>
    [words.label(row.id), words.about(row.id) ?? ""].some((text) => text.toLocaleLowerCase().includes(word));
  const adds = GRID_ROWS.filter((row) => addsTo(draft, base, row));
  const nothingYet = adds.length === 0 && !GRID_ROWS.some((row) => addsTo(saved, base, row));
  // What everyone has, people with the role have too.
  const has = GRID_ROWS.filter((row) => adds.includes(row) || everyoneHasSome(base, row));
  // A row stays while it is being emptied: it goes when that is saved.
  const listed = GRID_ROWS.filter((row) => has.includes(row) || addsTo(saved, base, row));
  // A search looks everywhere: what is not here is what somebody comes to find.
  const flat = word ? GRID_ROWS.filter(found) : listed;

  const line = (row: GridRow, first: boolean) => {
    const columns = columnsOf(row);
    return (
      <GridLine key={row.id} label={words.label(row.id)} about={words.about(row.id)} first={first}>
        {COLUMNS.map((column) => (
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
              <AccessBox row={row} column={column} draft={draft} saved={saved} base={base} readOnly={readOnly} admin={admin} onChange={onChange} />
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
        tracks={TRACKS}
        minWidth={980}
        className="max-w-[1120px]"
        tools={
          <SegmentedControl<View>
            fill={false}
            aria-label={t("grid.find")}
            value={view}
            onChange={setView}
            options={[
              { value: "can", label: t("grid.can", { role }) },
              { value: "everything", label: t("grid.everything") },
            ]}
          />
        }
        note={note ?? (view === "can" && nothingYet && !word ? t("grid.nothingYet", { role }) : undefined)}
        noteIsHint={!note}
        head={COLUMNS.map((column) => <GridHead key={column} icon={COLUMN_ICON[column]} label={words.whose(column)} />)}
        instead={word && flat.length === 0 && (
          <div className="border-t border-divider">
            <NoResults title={t("grid.nothing", { query: query.trim() })} hint={t("grid.nothingHint")} />
          </div>
        )}
        foot={view === "everything" || word ? undefined : nothingYet ? (
          <>
            {!readOnly && <span>{t("grid.clickBox", { role })}</span>}
            <Button type="button" variant="link" size="sm" className="ml-auto text-accent-text" onClick={() => setView("everything")}>
              {t("grid.showEverything")}
              <Icon icon={ArrowRight01Icon} size="sm" />
            </Button>
          </>
        ) : t("grid.foot", { count: has.length, total: GRID_ROWS.length })}
      >
        {view === "can" || word ? (
          <div role="rowgroup" className="border-t border-divider">{flat.map((row, at) => line(row, at === 0))}</div>
        ) : (
          GROUPS.map((group) => {
            const rows = GRID_ROWS.filter((row) => row.group === group);
            const title = t(`groups.${group}`);
            return (
              <GridGroup
                key={group}
                icon={GROUP_ICON[group]}
                title={title}
                count={t("grid.ofGroup", { count: rows.filter((row) => has.includes(row)).length, total: rows.length })}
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
