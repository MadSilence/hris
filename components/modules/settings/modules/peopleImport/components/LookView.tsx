"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { PeopleImportDTO, PeopleImportRowDTO } from "@/api/modules/peopleImport/dto";
import { Button } from "@/components/desact/button";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { SettingsSheet } from "@/components/ui/SettingsSheet";
import { useShortDates } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { cn } from "@/lib/cn";
import { useEditPeopleImportRows, usePeopleImportRows } from "../hooks";
import { EditableCell } from "./EditableCell";
import { cellOf, columnsOf, isDay, nameKey, type Column } from "./fileRows";
import { TableHero } from "./parts";

const PAGE = 100;

type Props = {
  file: PeopleImportDTO;
  /** The people coming in with it: whose name stands behind an email, and who is in which department. */
  people: PeopleImportDTO | null;
  onBack: () => void;
  onColumns: () => void;
};

type EditCell = (row: PeopleImportRowDTO, column: Column | undefined, shown?: string | null, strong?: boolean) => React.ReactNode;

/** What a structure, a balances or a past-leaves file holds, as its reader would write it down. Every change is saved as it is made. */
export const LookView: React.FC<Props> = (props) => (props.people ? <WithPeople {...props} people={props.people} /> : <Look {...props} peopleRows={[]} />);

const WithPeople: React.FC<Props & { people: PeopleImportDTO }> = (props) => {
  const rows = usePeopleImportRows(props.people.id, false);
  return <Look {...props} peopleRows={rows.data ?? []} />;
};

const Look: React.FC<Props & { peopleRows: PeopleImportRowDTO[] }> = ({ file, people, peopleRows, onBack, onColumns }) => {
  const t = useTranslations("peopleImport");
  const dates = useShortDates();
  const rows = usePeopleImportRows(file.id, false);
  const edit = useEditPeopleImportRows();
  const list = rows.data ?? [];
  const columns = columnsOf(file, t);
  const by = (field: string) => columns.find((column) => column.field === field);
  const peopleColumns = people ? columnsOf(people, t) : [];
  const peopleBy = (field: string) => peopleColumns.find((column) => column.field === field);

  const cell: EditCell = (row, column, shown, strong) =>
    column ? (
      <EditableCell
        at={{ row, column: column.index }}
        header={column.header}
        shown={shown}
        strong={strong}
        disabled={edit.isPending}
        onCommit={(value) =>
          edit.mutate({
            batchId: file.batchId,
            id: file.id,
            body: { version: file.version, edits: [{ rowNumber: row.rowNumber, column: column.index, value: value || null }], removeRows: [] },
          })}
      />
    ) : <span className="px-3.5 text-tertiary">—</span>;

  const names = new Map(peopleRows.map((row) => [nameKey(cellOf(row, peopleBy("sys:email"))), row.name ?? ""]));
  const nameOf = (email: string) => names.get(nameKey(email)) || email;

  const columnsButton = <Button type="button" variant="ghost" onClick={onColumns}>{t("rows.columns")}</Button>;
  const hero = (title: string, about: string) => <TableHero onBack={onBack} title={title} about={about} action={columnsButton} />;

  const asOf = [...new Set(list.map((row) => row.preview?.asOf).filter((day): day is string => typeof day === "string"))];
  const heading = {
    ORG_STRUCTURE: () => hero(
      [
        ...(file.summary.departments ? [t("rows.departments", { count: file.summary.departments })] : []),
        ...(file.summary.teams ? [t("rows.teams", { count: file.summary.teams })] : []),
      ].join(" · "),
      t("rows.structureAbout", { fileName: file.fileName }),
    ),
    LEAVE_BALANCES: () => hero(
      t("rows.balances", { count: file.rowCount }),
      asOf.length === 1
        ? t("rows.balancesAbout", { fileName: file.fileName, date: dates.date(asOf[0]) })
        : t("rows.balancesAboutDates", { fileName: file.fileName }),
    ),
    PAST_LEAVES: () => hero(t("rows.pastLeaves", { count: file.rowCount }), t("rows.pastLeavesAbout")),
    PEOPLE_CREATE: () => null,
  }[file.kind];

  return (
    <SettingsSheet className="max-w-[1000px] overflow-hidden">
      {heading()}
      <div className="px-[34px] py-[18px]" aria-busy={rows.isLoading || edit.isPending || undefined}>
        {rows.error ? (
          <ErrorState error={rows.error} compact onRetry={() => void rows.refetch()} />
        ) : rows.isLoading ? (
          [0, 1, 2].map((row) => <span key={row} className="shimmer my-3.5 block h-5 w-3/5 rounded-control bg-mist" />)
        ) : file.kind === "ORG_STRUCTURE" ? (
          <Structure rows={list} by={by} cell={cell} counts={countsByUnit(peopleRows, peopleBy("sys:department"), peopleBy("sys:team"))} />
        ) : file.kind === "LEAVE_BALANCES" ? (
          <Balances rows={list} by={by} cell={cell} nameOf={nameOf} />
        ) : (
          <PastLeaves rows={list} by={by} cell={cell} nameOf={nameOf} />
        )}
        <FormError message={edit.error ? messageForError(edit.error) : null} className="mt-3" />
      </div>
    </SettingsSheet>
  );
};

type TableProps = { rows: PeopleImportRowDTO[]; by: (field: string) => Column | undefined; cell: EditCell };

/** Names of departments and teams with how many of the coming people each has. */
const countsByUnit = (people: PeopleImportRowDTO[], department?: Column, team?: Column): Map<string, number> => {
  const counts = new Map<string, number>();
  const add = (unit: string) => counts.set(unit, (counts.get(unit) ?? 0) + 1);
  for (const row of people) {
    const inDepartment = cellOf(row, department);
    if (inDepartment) add(`DEPARTMENT:${nameKey(inDepartment)}`);
    for (const one of cellOf(row, team).split(/[,;]/)) if (one.trim()) add(`TEAM:${nameKey(one)}`);
  }
  return counts;
};

const LookTable: React.FC<{ label: string; heads: string[]; children: React.ReactElement[] }> = ({ label, heads, children }) => {
  const tCommon = useTranslations("common");
  const [limit, setLimit] = React.useState(PAGE);
  return (
    <>
      <div className="overflow-x-auto">
        <table aria-label={label} className="w-full border-separate border-spacing-0">
          <thead>
            <tr>
              {heads.map((head) => (
                <th key={head} scope="col" className="border-b border-divider px-3.5 py-2 text-left text-hint font-medium whitespace-nowrap text-tertiary first:pl-0">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>{children.slice(0, limit)}</tbody>
        </table>
      </div>
      {children.length > limit && (
        <div className="mt-3 flex justify-center">
          <Button type="button" variant="ghost" onClick={() => setLimit(limit + PAGE)}>{tCommon("actions.showMore")}</Button>
        </div>
      )}
    </>
  );
};

const Td: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => (
  <td className={cn("h-12 border-b border-divider", className)}>{children}</td>
);

const Who: React.FC<{ name: string }> = ({ name }) => (
  <Td className="pr-3.5">
    <span className="flex items-center gap-2.5">
      <PersonAvatar name={name} size={28} />
      <span className="max-w-64 truncate text-body font-semibold text-primary">{name}</span>
    </span>
  </Td>
);

const Structure: React.FC<TableProps & { counts: Map<string, number> }> = ({ rows, by, cell, counts }) => {
  const t = useTranslations("peopleImport");
  const isTeam = (row: PeopleImportRowDTO) => row.preview?.type === "TEAM";
  const table = (label: string, list: PeopleImportRowDTO[], team: boolean) =>
    list.length > 0 && (
      <LookTable
        label={label}
        heads={[t("rows.name"), ...(team ? [] : [t("rows.inside")]), t("rows.lead"), ...(counts.size > 0 ? [t("rows.peopleColumn")] : [])]}
      >
        {list.map((row) => (
          <tr key={row.rowNumber}>
            <Td><div style={{ paddingLeft: team ? 0 : Math.max(Number(row.preview?.depth ?? 1) - 1, 0) * 28 }}>{cell(row, by("org:name"), null, true)}</div></Td>
            {!team && <Td>{cell(row, by("org:parent"))}</Td>}
            <Td>{cell(row, by("org:lead"))}</Td>
            {counts.size > 0 && (
              <Td className="px-3.5 text-label font-normal text-primary">
                {counts.get(`${team ? "TEAM" : "DEPARTMENT"}:${nameKey(cellOf(row, by("org:name")))}`) ?? 0}
              </Td>
            )}
          </tr>
        ))}
      </LookTable>
    );
  return (
    <div className="flex flex-col gap-7">
      {table(t("rows.departments", { count: 2 }), inTreeOrder(rows.filter((row) => !isTeam(row)), by), false)}
      {table(t("rows.teams", { count: 2 }), rows.filter(isTeam), true)}
    </div>
  );
};

/** Each department right under the one it sits in, whatever order the file has them in. */
const inTreeOrder = (rows: PeopleImportRowDTO[], by: TableProps["by"]): PeopleImportRowDTO[] => {
  const names = new Set(rows.map((row) => nameKey(cellOf(row, by("org:name")))));
  const children = new Map<string, PeopleImportRowDTO[]>();
  for (const row of rows) {
    const parent = nameKey(cellOf(row, by("org:parent")));
    const under = names.has(parent) ? parent : "";
    children.set(under, [...(children.get(under) ?? []), row]);
  }
  const ordered: PeopleImportRowDTO[] = [];
  const seen = new Set<PeopleImportRowDTO>();
  const walk = (parent: string) => {
    for (const row of children.get(parent) ?? []) {
      if (seen.has(row)) continue;
      seen.add(row);
      ordered.push(row);
      const name = nameKey(cellOf(row, by("org:name")));
      if (name) walk(name);
    }
  };
  walk("");
  // Departments that sit in one another have no top to start from.
  return [...ordered, ...rows.filter((row) => !seen.has(row))];
};

const Balances: React.FC<TableProps & { nameOf: (email: string) => string }> = ({ rows, by, cell, nameOf }) => {
  const t = useTranslations("peopleImport");
  const kindOf = (row: PeopleImportRowDTO) => cellOf(row, by("bal:leave_type")) || cellOf(row, by("bal:policy"));
  const kinds = [...new Map(rows.map((row) => [nameKey(kindOf(row)), kindOf(row)])).entries()];
  const people = new Map<string, Map<string, PeopleImportRowDTO[]>>();
  for (const row of rows) {
    const email = nameKey(cellOf(row, by("bal:email")));
    const own = people.get(email) ?? new Map<string, PeopleImportRowDTO[]>();
    own.set(nameKey(kindOf(row)), [...(own.get(nameKey(kindOf(row))) ?? []), row]);
    people.set(email, own);
  }
  const amount = (row: PeopleImportRowDTO) => {
    const target = row.preview?.target;
    if (target === undefined || target === null) return null;
    return row.preview?.unit === "HOURS" ? t("rows.hours", { count: String(target) }) : t("rows.days", { count: Number(target) });
  };
  return (
    <LookTable label={t("kinds.leaveBalances.title")} heads={[t("rows.person"), ...kinds.map(([, kind]) => kind)]}>
      {[...people].map(([email, own]) => (
        <tr key={email}>
          <Who name={nameOf(email)} />
          {kinds.map(([key]) => (
            <Td key={key}>
              {(own.get(key) ?? []).map((row) => <React.Fragment key={row.rowNumber}>{cell(row, by("bal:balance"), amount(row))}</React.Fragment>)}
              {!own.has(key) && <span className="px-3.5 text-tertiary">—</span>}
            </Td>
          ))}
        </tr>
      ))}
    </LookTable>
  );
};

const PastLeaves: React.FC<TableProps & { nameOf: (email: string) => string }> = ({ rows, by, cell, nameOf }) => {
  const t = useTranslations("peopleImport");
  const dates = useShortDates();
  const day = (row: PeopleImportRowDTO, field: string) => {
    const value = cellOf(row, by(field));
    return cell(row, by(field), isDay(value) ? dates.date(value) : null);
  };
  return (
    <LookTable label={t("kinds.pastLeaves.title")} heads={[t("rows.person"), t("rows.kind"), t("fields.leaveStart"), t("fields.leaveEnd"), t("fields.leaveDays")]}>
      {rows.map((row) => (
        <tr key={row.rowNumber}>
          <Who name={nameOf(cellOf(row, by("his:email")))} />
          <Td>{cell(row, by("his:kind"))}</Td>
          <Td>{day(row, "his:start")}</Td>
          <Td>{day(row, "his:end")}</Td>
          <Td>{cell(row, by("his:days"))}</Td>
        </tr>
      ))}
    </LookTable>
  );
};
