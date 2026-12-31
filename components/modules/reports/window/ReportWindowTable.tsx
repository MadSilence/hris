"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { ReportResult, ReportRow } from "@/api/modules/reports/dto";
import { Avatar, AvatarFallback } from "@/components/desact/avatar";
import { TruncatedText } from "@/components/ui/DataTable";
import { useFittedTable, type ColumnFit } from "@/components/ui/FittedColumns";
import { cn } from "@/lib/cn";
import { useDateFormatter } from "@/lib/date";
import { useMeasureLabel } from "../charts/useMeasureLabel";
import {
  ChartFigure,
  isAdditive,
  mainCurrency,
  measureColumns,
  tableOf,
  useNumberFormat,
  valueOf,
  type BuiltChart,
  type ChartData,
  type ChartValue,
  useCategoryLabel,
  useGroupDetail,
  usePeriodLabel,
} from "../charts";

/** A group a reader can open: its key as the result gave it, its name, and how many people it holds. */
export type DrillTarget = { key: NonNullable<ReportRow["key"]>; group: string; count: number | null };

type Cell =
  | { kind: "text"; text: string; strong?: boolean; detail?: string; date?: boolean }
  | { kind: "value"; value: ChartValue; drill?: DrillTarget; percent?: boolean; days?: boolean; main?: boolean }
  | { kind: "person"; name: string };

type Table = { headers: string[]; rows: { key: string; cells: Cell[] }[]; total?: { label: string; cells: Cell[] } };

const DAY = 86_400_000;

/** Measures counted in days, written "12 days" rather than a bare number. */
const DAY_MEASURES = new Set(["max_days_overdue"]);

const nearYear = (a: string, b: string) => {
  const days = Math.abs(Date.parse(b) - Date.parse(a)) / DAY;
  return days >= 360 && days <= 370;
};

/**
 * The numbers under the chart, laid out for what the chart shows: one row per group with its share and its change,
 * the groups of a second split side by side, a period's rise and fall — or, for a list, the people themselves.
 */
const useWindowTable = (result: ReportResult, chart: BuiltChart, drillable: boolean): Table | null => {
  const t = useTranslations("reports.window.table");
  const tc = useTranslations("reports.chart");
  const measureLabel = useMeasureLabel();
  const formatDate = useDateFormatter();
  const format = useNumberFormat();
  const category = useCategoryLabel();
  const period = usePeriodLabel();
  const groupDetail = useGroupDetail();

  const text = (value: string, strong = false, date = false): Cell => ({ kind: "text", text: value, strong, date });
  const plain = (n: number | null): ChartValue => ({ value: n, suppressed: false });

  if (chart.kind === "TABLE") {
    const table = tableOf(result);
    const named = table.rows.some((r) => r.name !== null);
    const isDate = (value: string, type?: string) => type === "DATE" && /^\d{4}-\d{2}-\d{2}$/.test(value);
    const write = (value: string, type?: string) => (isDate(value, type) ? formatDate(value, { style: "medium" }) : value);
    const changes = result.shape === "CHANGES";
    const CHANGE_WORDS = ["changeWhat", "changeWas", "changeNow", "changeFrom"] as const;
    return {
      headers: [
        ...(named ? [tc("name")] : []),
        ...table.columns.map((c, i) => (changes && CHANGE_WORDS[i] ? t(CHANGE_WORDS[i]) : c.label)),
      ],
      rows: table.rows.map((row) => ({
        key: row.key,
        cells: [
          ...(named ? [{ kind: "person" as const, name: row.name ?? "" }] : []),
          ...table.columns.map((c) => text(write(row.cells[c.key] ?? "", c.type), false, isDate(row.cells[c.key] ?? "", c.type))),
        ],
      })),
    };
  }

  const measures = measureColumns(result);
  const first = measures[0];
  if (!first) return null;
  const currency = mainCurrency(result, first.key);
  const unit = currency ? ("money" as const) : first.percent ? ("percent" as const) : ("number" as const);

  if (chart.kind === "NUMBER" && result.columns.every((c) => c.kind !== "DIMENSION")) {
    const row = result.rows[0] ?? result.totals;
    if (!row?.compare || !result.compareTo) return null;
    const now = valueOf(row, first.key, currency);
    const then = valueOf(row, first.key, currency, "compare");
    const change = now.value !== null && then.value !== null ? now.value - then.value : null;
    return {
      headers: [t("comparedWith"), t("then", { measure: measureLabel(first) }), t("change")],
      rows: [
        {
          key: "compare",
          cells: [
            text(formatDate(result.compareTo, { style: "medium" }), false, true),
            { kind: "value", value: then },
            text(change === null ? "—" : format.delta(change)),
          ],
        },
      ],
    };
  }

  const data: ChartData | null = "data" in chart ? chart.data : null;
  const axisColumn = result.columns.find((c) => c.kind === "DIMENSION");
  const axisLabel = axisColumn ? measureLabel(axisColumn) : "";

  if (data && (chart.kind === "MULTI_LINE" || chart.kind === "HEAT_MAP")) {
    const seriesColumn = result.columns.filter((c) => c.kind === "DIMENSION").find((c) => c !== axisColumn);
    const seriesLabel = seriesColumn ? measureLabel(seriesColumn) : "";
    const firstAt = 0;
    const lastAt = data.categories.length - 1;
    if (chart.kind === "MULTI_LINE") {
      return {
        headers: [
          seriesLabel,
          period(data.categories[lastAt]?.key ?? "", "monthYear"),
          period(data.categories[firstAt]?.key ?? "", "monthYear"),
          t("change"),
        ],
        rows: data.series.map((s) => {
          const last = s.values[lastAt] ?? plain(null);
          const start = s.values[firstAt] ?? plain(null);
          const change = last.value !== null && start.value !== null ? format.delta(last.value - start.value) : "—";
          return { key: s.key, cells: [text(s.label), { kind: "value", value: last }, { kind: "value", value: start }, text(change)] };
        }),
      };
    }
    return {
      headers: [seriesLabel, t("average"), t("highest"), t("lowest")],
      rows: data.series.map((s) => {
        const known = s.values.map((v, i) => ({ v: v.value, i })).filter((x): x is { v: number; i: number } => x.v !== null);
        const avg = known.length ? known.reduce((sum, x) => sum + x.v, 0) / known.length : null;
        const hi = known.reduce<{ v: number; i: number } | null>((b, x) => (b === null || x.v > b.v ? x : b), null);
        const lo = known.reduce<{ v: number; i: number } | null>((b, x) => (b === null || x.v < b.v ? x : b), null);
        const at = (x: { v: number; i: number } | null) =>
          x ? t("valueAt", { value: format.value(x.v, unit, currency ?? undefined), period: period(data.categories[x.i]?.key ?? "") }) : "—";
        return { key: s.key, cells: [text(s.label), { kind: "value", value: plain(avg) }, text(at(hi)), text(at(lo))] };
      }),
    };
  }

  if (data && chart.kind === "STACKED_BARS") {
    return {
      headers: [axisLabel, ...data.series.map((s) => s.label), t("total")],
      rows: data.categories.map((c, i) => {
        const sum = data.series.reduce((acc, s) => acc + (s.values[i]?.value ?? 0), 0);
        return {
          key: c.key,
          cells: [
            text(category(c)),
            ...data.series.map((s): Cell => ({ kind: "value", value: s.values[i] ?? plain(null) })),
            { kind: "value", value: plain(sum) },
          ],
        };
      }),
    };
  }

  if (data && chart.kind === "TWO_SIDED_BARS" && data.series.length === 2) {
    return {
      headers: [axisLabel, data.series[0].label, data.series[1].label, t("net")],
      rows: data.categories.map((c, i) => {
        const up = data.series[0].values[i] ?? plain(null);
        const down = data.series[1].values[i] ?? plain(null);
        const net = up.value !== null && down.value !== null ? format.delta(up.value - down.value) : "—";
        return { key: c.key, cells: [text(period(c.key, "monthYear")), { kind: "value", value: up }, { kind: "value", value: down }, text(net)] };
      }),
    };
  }

  const dims = result.columns.filter((c) => c.kind === "DIMENSION");
  const timeAxis = chart.kind === "LINE" || chart.kind === "COLUMNS";
  const totalValue = result.totals ? valueOf(result.totals, first.key, currency) : null;
  // A result that carries its own share already says it; a second column would repeat it.
  // Beside a second figure a share would not say which of the two it is a share of.
  const withShare =
    dims.length === 1 &&
    measures.length === 1 &&
    isAdditive(first.key) &&
    !measures.some((m) => m.percent) &&
    totalValue?.value != null &&
    totalValue.value > 0;
  // Each measure in its own unit: the first one's would write a share as a bare count.
  const ownUnit = (m: (typeof measures)[number]) => Boolean(m.percent) && !first.percent;
  const hasCompare = result.rows.some((r) => r.compare && first.key in r.compare);
  const compareHeader = result.compareTo
    ? nearYear(result.compareTo, result.asOf ?? result.to ?? result.compareTo)
      ? t("vsYearAgo")
      : t("vsDate", { date: formatDate(result.compareTo, { style: "medium" }) })
    : t("change");
  const label = (row: ReportRow, i: number) => {
    const cell = row.dimensions?.[i];
    const raw = cell?.label ?? (cell?.value === null || cell?.value === undefined ? "" : String(cell.value));
    return timeAxis && dims[i]?.type !== "BUCKET" ? period(raw, "monthYear") : raw;
  };
  const ordered =
    dims.length === 1 && chart.kind === "BARS"
      ? [...result.rows].sort((a, b) => (valueOf(b, first.key, currency).value ?? -Infinity) - (valueOf(a, first.key, currency).value ?? -Infinity))
      : result.rows;

  const rows = ordered.map((row, index) => {
    const group = dims.map((_, i) => label(row, i)).join(" · ");
    const main = valueOf(row, first.key, currency);
    const drill: DrillTarget | undefined =
      drillable && row.key && main.value !== null && !main.suppressed ? { key: row.key, group, count: row.people ?? null } : undefined;
    const cells: Cell[] = [
      ...dims.map((_, i): Cell => ({ kind: "text", text: label(row, i), detail: groupDetail(row.dimensions?.[i]?.detail) || undefined })),
      ...measures.map((m, i): Cell => ({
        kind: "value",
        value: valueOf(row, m.key, mainCurrency(result, m.key)),
        drill: i === 0 ? drill : undefined,
        percent: ownUnit(m),
        days: DAY_MEASURES.has(m.key),
        main: i === 0,
      })),
    ];
    if (withShare && totalValue?.value) cells.push(text(main.value === null || main.suppressed ? "—" : format.share(main.value, totalValue.value)));
    if (hasCompare) {
      const before = valueOf(row, first.key, currency, "compare");
      cells.push(text(main.value !== null && before.value !== null ? format.delta(main.value - before.value) : "—"));
    }
    return { key: row.key?.map(String).join("|") || String(index), cells };
  });

  const headers = [
    ...dims.map((d) => measureLabel(d)),
    ...measures.map((m) => measureLabel(m)),
    ...(withShare ? [tc("share")] : []),
    ...(hasCompare ? [compareHeader] : []),
  ];

  const totalChange = (row: ReportRow | undefined) => {
    const now = valueOf(row, first.key, currency);
    const before = valueOf(row, first.key, currency, "compare");
    return now.value !== null && before.value !== null ? format.delta(now.value - before.value) : "";
  };
  const total =
    result.totals && dims.length > 0 && rows.length > 1
      ? {
          label: t("totalOf", { count: rows.length + (result.groupsNotShown ?? 0) }),
          cells: [
            ...dims.slice(1).map(() => text("")),
            ...measures.map((m): Cell => ({
              kind: "value",
              value: valueOf(result.totals, m.key, mainCurrency(result, m.key)),
              percent: ownUnit(m),
              days: DAY_MEASURES.has(m.key),
            })),
            ...(withShare && totalValue?.value ? [text(format.share(totalValue.value, totalValue.value))] : []),
            ...(hasCompare ? [text(totalChange(result.totals))] : []),
          ],
        }
      : undefined;

  return { headers, rows, total };
};

const CellView: React.FC<{
  cell: Cell;
  write: (n: number) => string;
  writePercent: (n: number) => string;
  onDrill?: (target: DrillTarget) => void;
  first: boolean;
  accent: boolean;
}> = ({ cell, write: writeMain, writePercent, onDrill, first, accent }) => {
  const t = useTranslations("reports.window.table");
  if (cell.kind === "person") {
    return (
      <span className="flex min-w-0 items-center gap-2.5">
        <Avatar className="size-6">
          <AvatarFallback name={cell.name} />
        </Avatar>
        <TruncatedText text={cell.name} className="text-body font-semibold text-primary" />
      </span>
    );
  }
  const write =
    cell.kind === "value" && cell.days
      ? (n: number) => t("days", { count: n })
      : cell.kind === "value" && cell.percent
        ? writePercent
        : writeMain;
  if (cell.kind === "text") {
    const tone = first || cell.strong ? "text-primary" : "text-secondary";
    if (cell.detail) {
      return (
        <span className="flex min-w-0 items-baseline gap-1 text-body">
          <TruncatedText text={cell.text} className={cn("min-w-0", tone)} />
          <span className="shrink-0 truncate text-secondary">· {cell.detail}</span>
        </span>
      );
    }
    return <TruncatedText text={cell.text} className={cn("block text-body", tone)} />;
  }
  if (cell.drill && onDrill) {
    const target = cell.drill;
    return (
      <button
        type="button"
        onClick={() => onDrill(target)}
        className="text-body font-medium text-accent-text tabular-nums outline-none hover:underline focus-visible:underline"
      >
        {cell.value.value === null ? "—" : write(cell.value.value)}
      </button>
    );
  }
  return (
    <ChartFigure
      value={cell.value}
      format={write}
      className={cn("text-body tabular-nums", accent && cell.main ? "font-medium text-accent-text" : "text-secondary")}
    />
  );
};

/*
 * Every column fits its content: a person as People's Name, a group's name wide, the figures short. No column goes
 * under its whole title nor a date under its own width; past that the table scrolls sideways, and the pinned total
 * with it, on the same widths.
 */
const PERSON_FIT: ColumnFit = { cap: 320, least: 240, guess: 260 };
const GROUP_FIT: ColumnFit = { cap: 360, least: 160, guess: 240 };
const DATE_FIT: ColumnFit = { cap: 160, least: 100, guess: 120, whole: true };
const TEXT_FIT: ColumnFit = { cap: 280, least: 100, guess: 160 };
const FIGURE_FIT: ColumnFit = { cap: 200, least: 80, guess: 120 };

/** Each column's fit, read from what its cells hold. */
const fitsOf = (table: Table): ColumnFit[] =>
  table.headers.map((_, i) => {
    const cells = table.rows.map((r) => r.cells[i]).filter((c): c is Cell => Boolean(c));
    if (cells.some((c) => c.kind === "person")) return PERSON_FIT;
    if (cells.some((c) => c.kind === "text" && c.date)) return DATE_FIT;
    if (i === 0) return GROUP_FIT;
    return cells.every((c) => c.kind === "value") ? FIGURE_FIT : TEXT_FIT;
  });

const NO_FITS: ColumnFit[] = [];

/**
 * What the table shares with its total, pinned outside its scroller: the measured column widths, and the total's box,
 * which follows the table's sideways scroll.
 */
type SharedColumns = {
  widths: number[] | null;
  setWidths: (widths: number[] | null) => void;
  follower: React.MutableRefObject<HTMLElement | null>;
};

const SharedColumnsContext = React.createContext<SharedColumns | null>(null);

/** Around a {@link ReportWindowTable} and its {@link ReportWindowTotal}, so the two keep one set of columns. */
export const ReportTableColumns: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [widths, setWidths] = React.useState<number[] | null>(null);
  const follower = React.useRef<HTMLElement | null>(null);
  const value = React.useMemo(() => ({ widths, setWidths, follower }), [widths]);
  return <SharedColumnsContext.Provider value={value}>{children}</SharedColumnsContext.Provider>;
};

const sum = (ns: number[]) => ns.reduce((a, n) => a + n, 0);

/** How a table's figures are written: the first measure's unit and currency, a share beside it as a whole percent. */
const useWriters = (result: ReportResult) => {
  const format = useNumberFormat();
  const first = measureColumns(result)[0];
  const currency = first ? mainCurrency(result, first.key) : null;
  const unit = currency ? ("money" as const) : first?.percent ? ("percent" as const) : ("number" as const);
  return {
    write: (n: number) => format.value(n, unit, currency ?? undefined),
    writePercent: (n: number) => format.wholePercent(n),
  };
};

/**
 * The table under the chart, every group of it. The first number of a group opens the people behind it. The total is
 * not part of it: {@link ReportWindowTotal} pins it under the scrolling body, so it never floats over a row.
 */
export const ReportWindowTable: React.FC<{
  result: ReportResult;
  chart: BuiltChart;
  onDrill?: (target: DrillTarget) => void;
  /** The main figures in the accent even where they open nothing — a preview of the window's table. */
  accent?: boolean;
  className?: string;
}> = ({ result, chart, onDrill, accent = false, className }) => {
  const table = useWindowTable(result, chart, Boolean(onDrill));
  const { write, writePercent } = useWriters(result);
  const shared = React.useContext(SharedColumnsContext);
  const fits = table ? fitsOf(table) : NO_FITS;
  const fit = useFittedTable(fits, result, table?.rows.length ?? 0);
  const widths = fits.map((_, i) => fit.head(i)?.width);
  const widthsKey = widths.every((w): w is number => typeof w === "number") && widths.length > 0 ? widths.join(",") : "";
  const setShared = shared?.setWidths;
  React.useEffect(() => {
    setShared?.(widthsKey ? widthsKey.split(",").map(Number) : null);
  }, [setShared, widthsKey]);
  if (!table || table.rows.length === 0) return null;

  return (
    <div
      ref={fit.frameRef}
      onScroll={(e) => {
        const follower = shared?.follower.current;
        if (follower) follower.scrollLeft = e.currentTarget.scrollLeft;
      }}
      className={cn("scroll-thumb overflow-x-auto", className)}
    >
      <table
        data-slot="report-window-table"
        className="w-full table-fixed border-collapse text-left"
        style={{ minWidth: sum(fit.least) }}
      >
        <thead>
          <tr className="h-9 border-b border-divider">
            {table.headers.map((h, i) => (
              <th key={`${h}-${i}`} scope="col" style={fit.head(i)} className="pr-4 text-hint font-medium whitespace-nowrap text-tertiary">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.key} className="h-11 border-b border-divider">
              {row.cells.map((cell, i) => (
                <td key={i} className="pr-4">
                  <CellView
                    cell={cell}
                    write={write}
                    writePercent={writePercent}
                    onDrill={onDrill}
                    first={i === 0}
                    accent={accent}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {table.total ? (
          // The pinned total's cells, laid out but not shown, so a column is as wide as its total too.
          <tfoot aria-hidden>
            <tr className="collapse">
              <TotalCells total={table.total} write={write} writePercent={writePercent} />
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
};

const TotalCells: React.FC<{
  total: NonNullable<Table["total"]>;
  write: (n: number) => string;
  writePercent: (n: number) => string;
}> = ({ total, write, writePercent }) => (
  <>
    <td className="pr-4 pl-4">
      <TruncatedText text={total.label} className="block text-body font-semibold whitespace-nowrap text-primary" />
    </td>
    {total.cells.map((cell, i) => (
      <td key={i} className="pr-4">
        {cell.kind === "value" ? (
          <ChartFigure
            value={cell.value}
            format={cell.percent ? writePercent : write}
            className={cn("text-body tabular-nums", i === 0 ? "font-semibold text-primary" : "text-secondary")}
          />
        ) : cell.kind === "text" ? (
          <span className="text-body text-secondary tabular-nums">{cell.text}</span>
        ) : null}
      </td>
    ))}
  </>
);

/** The total of a table with several groups: one row on the grey surface, its columns lined up with the table's. */
export const ReportWindowTotal: React.FC<{ result: ReportResult; chart: BuiltChart; className?: string }> = ({
  result,
  chart,
  className,
}) => {
  const table = useWindowTable(result, chart, false);
  const { write, writePercent } = useWriters(result);
  const shared = React.useContext(SharedColumnsContext);
  const widths = shared?.widths && table && shared.widths.length === table.headers.length ? shared.widths : null;
  const total = table?.rows.length ? table.total : undefined;
  if (!table || !total) return null;
  return (
    <div
      data-slot="report-total"
      ref={(el) => {
        if (shared) shared.follower.current = el;
      }}
      className={cn("overflow-hidden rounded-tint bg-subtle", className)}
    >
      <table className="w-full table-fixed border-collapse text-left" style={widths ? { width: sum(widths) } : undefined}>
        {widths ? (
          <colgroup>
            {widths.map((w, i) => (
              <col key={i} style={{ width: w }} />
            ))}
          </colgroup>
        ) : null}
        <tbody>
          <tr className="h-11">
            <TotalCells total={total} write={write} writePercent={writePercent} />
          </tr>
        </tbody>
      </table>
    </div>
  );
};
