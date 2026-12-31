"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon, Download01Icon, UndoIcon } from "@hugeicons/core-free-icons";
import type { PeopleImportDTO, PeopleImportRowDTO } from "@/api/modules/peopleImport/dto";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { triggerExportDownload } from "@/components/ui/ExportDataModal/triggerExportDownload";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { useShortDates } from "@/lib/date";
import { messageForCode, messageForError } from "@/lib/errors/errorMessages";
import { cn } from "@/lib/cn";
import { useCheckPeopleImports, useEditPeopleImportRows, usePeopleImportRows } from "../hooks";
import { EditableCell } from "./EditableCell";
import { cellOf, columnsOf, FIRST_NAME, isDay, LAST_NAME, peopleTabs, unknownLeads, type Column } from "./fileRows";
import { SheetFooter, TableHero } from "./parts";
import { PersonWindow } from "./PersonWindow";

/** Drawn at once; a file may hold two thousand rows. */
const PAGE = 100;

const HEAD = "border-b border-divider px-3.5 py-2 text-left text-hint font-medium whitespace-nowrap text-tertiary";
const CELL = "border-b border-divider";

const cellKey = (row: number, column: number) => `${row}:${column}`;

/**
 * The file's rows as a table. To fix: what is typed waits for "Check again", which checks every file once. To look:
 * each change is saved as it is made.
 */
export const RowsView: React.FC<{
  file: PeopleImportDTO;
  fixing: boolean;
  onBack: () => void;
  onStartOver: () => void;
  onColumns: () => void;
}> = ({ file, fixing, onBack, onStartOver, onColumns }) => {
  const t = useTranslations("peopleImport");
  const tCommon = useTranslations("common");
  const dates = useShortDates();
  const [all, setAll] = React.useState(!fixing);
  const [tab, setTab] = React.useState<string | null>(null);
  const [limit, setLimit] = React.useState(PAGE);
  const [drafts, setDrafts] = React.useState<Record<string, string>>({});
  const [removed, setRemoved] = React.useState<number[]>([]);
  const [open, setOpen] = React.useState<PeopleImportRowDTO | null>(null);
  const rows = usePeopleImportRows(file.id, !all);
  const edit = useEditPeopleImportRows();
  const check = useCheckPeopleImports();
  const list = rows.data ?? [];
  const isPeople = file.kind === "PEOPLE_CREATE";

  const columns = columnsOf(file, t);
  const first = columns.find((column) => column.field === FIRST_NAME);
  const last = columns.find((column) => column.field === LAST_NAME);
  const names = isPeople ? [first, last].filter((column): column is Column => column !== undefined) : [];
  const tabs = isPeople ? peopleTabs(columns) : [];
  const current = tabs.find((one) => one.tab === tab) ?? tabs[0];
  const wrongColumns = new Set(list.flatMap((row) => row.errors.map((error) => error.column)));
  const shownColumns = !isPeople
    ? columns
    : all
      ? current?.columns ?? []
      // Everything red is in sight at once.
      : columns.filter((column) => !names.includes(column) && wrongColumns.has(column.index));
  const drawn = new Set([...names, ...shownColumns].map((column) => column.index));
  const wholeRow = (row: PeopleImportRowDTO) => row.errors.filter((error) => error.column === null || !drawn.has(error.column));
  const hasWholeRow = list.some((row) => wholeRow(row).length > 0);

  const send = (edits: { rowNumber: number; column: number; value: string | null }[], removeRows: number[], done?: (files: PeopleImportDTO[]) => void) =>
    edit.mutate(
      { batchId: file.batchId, id: file.id, body: { version: file.version, edits, removeRows } },
      {
        onSuccess: (files) => {
          setDrafts({});
          setRemoved([]);
          done?.(files);
        },
      },
    );

  const leaveWhenClean = (files: PeopleImportDTO[]) => {
    if (files.find((one) => one.id === file.id)?.errorRowCount === 0) onBack();
  };

  const checkAgain = () => {
    if (Object.keys(drafts).length === 0 && removed.length === 0) {
      check.mutate(file.batchId, { onSuccess: leaveWhenClean });
      return;
    }
    const edits = Object.entries(drafts).map(([key, value]) => {
      const [rowNumber, column] = key.split(":").map(Number);
      return { rowNumber, column, value: value || null };
    });
    send(edits, removed, leaveWhenClean);
  };

  const commit = (row: PeopleImportRowDTO, column: number, value: string) => {
    if (fixing) setDrafts((now) => ({ ...now, [cellKey(row.rowNumber, column)]: value }));
    else send([{ rowNumber: row.rowNumber, column, value: value || null }], []);
  };

  const toggleRow = (row: number) => {
    if (fixing) setRemoved((now) => (now.includes(row) ? now.filter((one) => one !== row) : [...now, row]));
    else send([], [row]);
  };

  const busy = edit.isPending || check.isPending;
  const leads = unknownLeads(list);
  const error = edit.error ?? check.error;

  const cell = (row: PeopleImportRowDTO, column: Column, strong?: boolean) => {
    const value = cellOf(row, column);
    return (
      <EditableCell
        at={{ row, column: column.index }}
        header={column.header}
        draft={drafts[cellKey(row.rowNumber, column.index)]}
        shown={isDay(value) ? dates.date(value) : null}
        strong={strong}
        disabled={busy || removed.includes(row.rowNumber)}
        onCommit={(typed) => commit(row, column.index, typed)}
      />
    );
  };

  return (
    <SettingsSheet className="max-w-[1300px] overflow-hidden">
      <TableHero
        wrong={fixing}
        onBack={onBack}
        title={fixing
          ? t(isPeople ? "rows.peopleFix" : "rows.rowsFix", { errors: file.errorRowCount, total: file.rowCount })
          : t("rows.people", { count: file.rowCount })}
        about={fixing ? t("rows.fixAbout") : t("rows.peopleAbout", { fileName: file.fileName })}
        action={
          <>
            {leads.length > 0 && (
              <Button type="button" variant="secondary" disabled={busy} onClick={() => send(leads, [])}>{t("rows.clearLeads")}</Button>
            )}
            <Button type="button" variant="ghost" onClick={onColumns}>{t("rows.columns")}</Button>
            {fixing && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => void triggerExportDownload(`/api/people-imports/${file.id}/error-file`, "xlsx").catch(() => undefined)}
              >
                <Icon icon={Download01Icon} size="sm" />
                {t("rows.download")}
              </Button>
            )}
          </>
        }
      />
      <div className="px-[34px] py-[18px]">
        <div className="mb-3.5 flex flex-wrap items-center gap-3">
          {fixing && (
            <SegmentedControl
              size="pill"
              fill={false}
              aria-label={t("rows.whichAria")}
              value={all ? "all" : "wrong"}
              onChange={(value) => {
                setAll(value === "all");
                setLimit(PAGE);
              }}
              options={[
                { value: "wrong", label: t("rows.needFix", { count: file.errorRowCount }) },
                { value: "all", label: t("rows.all", { count: file.rowCount }) },
              ]}
            />
          )}
          {all && current && tabs.length > 1 && (
            <SegmentedControl
              size="pill"
              fill={false}
              aria-label={t("rows.tabsAria")}
              value={current.tab}
              onChange={setTab}
              options={tabs.map((one) => ({ value: one.tab, label: t(`rows.${one.tab}`) }))}
            />
          )}
          {file.lastEditedByName && file.lastEditedAt && (
            <span className="ml-auto text-hint text-tertiary">
              {t("rows.lastEdited", { name: file.lastEditedByName, when: dates.ago(file.lastEditedAt) })}
            </span>
          )}
        </div>
        {rows.error ? (
          <ErrorState error={rows.error} compact onRetry={() => void rows.refetch()} />
        ) : (
          <div className="overflow-x-auto" aria-busy={rows.isLoading || busy || undefined}>
            <table className="w-full border-separate border-spacing-0">
              <thead>
                <tr>
                  <th scope="col" className={cn(HEAD, "sticky left-0 z-10 w-[53px] min-w-[53px] bg-card")}>{t("rows.row")}</th>
                  {names.map((column, index) => (
                    <th key={column.index} scope="col" className={cn(HEAD, "sticky z-10 min-w-28 bg-card", index === 0 ? "left-[53px]" : "left-[165px] border-r")}>
                      {column.header}
                    </th>
                  ))}
                  {shownColumns.map((column) => <th key={column.index} scope="col" className={HEAD}>{column.header}</th>)}
                  {hasWholeRow && <th scope="col" className={HEAD}>{t("rows.wholeRow")}</th>}
                  <th scope="col" className={HEAD}><span className="sr-only">{tCommon("actions.remove")}</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.isLoading && [0, 1, 2].map((row) => (
                  <tr key={row}>
                    <td colSpan={names.length + shownColumns.length + 2} className={cn(CELL, "py-3")}>
                      <span className="shimmer block h-[18px] w-3/5 rounded-control bg-mist" />
                    </td>
                  </tr>
                ))}
                {list.slice(0, limit).map((row) => {
                  const gone = removed.includes(row.rowNumber);
                  return (
                    <tr key={row.rowNumber} className={cn(gone && "opacity-40")}>
                      <td className={cn(CELL, "sticky left-0 z-10 bg-card px-3.5 text-label font-normal tabular-nums text-tertiary")}>{row.rowNumber}</td>
                      {names.map((column, index) => (
                        <td key={column.index} className={cn(CELL, "sticky z-10 w-28 min-w-28 max-w-28 bg-card", index === 0 ? "left-[53px]" : "left-[165px] border-r")}>
                          {fixing ? cell(row, column, true) : (
                            <button
                              type="button"
                              onClick={() => setOpen(row)}
                              aria-label={t("rows.openPerson", { name: row.name || t("rows.nobody") })}
                              className="block min-h-[43px] w-full truncate rounded-control px-3.5 text-left text-body font-semibold text-primary outline-none hover:bg-accent-subtle focus-visible:shadow-focus"
                            >
                              {cellOf(row, column)}
                            </button>
                          )}
                        </td>
                      ))}
                      {shownColumns.map((column) => <td key={column.index} className={CELL}>{cell(row, column)}</td>)}
                      {hasWholeRow && (
                        <td className={cn(CELL, "min-w-48 px-3.5 text-hint text-danger-text")}>
                          {wholeRow(row).map((e, index) => (
                            <p key={index}>
                              {e.columnHeader && <b className="font-medium">{e.columnHeader} </b>}
                              {messageForCode(e.code, undefined, e.params)}
                            </p>
                          ))}
                        </td>
                      )}
                      <td className={cn(CELL, "w-10 text-right")}>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={busy}
                          aria-label={gone ? t("rows.keepRow", { row: row.rowNumber }) : t("rows.removeRow", { row: row.rowNumber })}
                          onClick={() => toggleRow(row.rowNumber)}
                        >
                          <Icon icon={gone ? UndoIcon : Delete02Icon} size="sm" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {list.length > limit && (
          <div className="mt-3 flex justify-center">
            <Button type="button" variant="ghost" onClick={() => setLimit(limit + PAGE)}>{tCommon("actions.showMore")}</Button>
          </div>
        )}
        <FormError message={error && !open ? messageForError(error) : null} className="mt-3" />
      </div>
      {fixing && (
        <SheetFooter>
          <span className="flex items-center gap-2">
            <Button type="button" variant="secondary" onClick={onStartOver}>{t("found.startOver")}</Button>
            <Button type="button" variant="ghost" onClick={onBack}>{tCommon("actions.back")}</Button>
          </span>
          <Button type="button" loading={busy} onClick={checkAgain}>{t("rows.checkAgain")}</Button>
        </SheetFooter>
      )}
      {open && (
        <PersonWindow
          row={open}
          names={names}
          tabs={tabs}
          saving={edit.isPending}
          error={edit.error ? messageForError(edit.error) : null}
          onSave={(edits) => send(edits, [], () => setOpen(null))}
          onClose={() => {
            edit.reset();
            setOpen(null);
          }}
        />
      )}
    </SettingsSheet>
  );
};
