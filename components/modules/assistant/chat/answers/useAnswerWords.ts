"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useShortDates, daysBetween, isoToday } from "@/lib/date";
import { useNumberFormat } from "@/lib/figureFormat";
import { formatDayAmount } from "@/models/timeOff/formatDayAmount";
import { labelOfChange } from "@/components/modules/organization/modules/profile/components/ScheduledChanges";
import type { ScheduledChange } from "@/models/user/ScheduledChange";
import type { ChangeRow, DataBlock, FigureStyle, Place, RowValue, TableCell } from "@/models/assistant";

type PageBlock = Extract<DataBlock, { kind: "page" }>;

/** People rows shown before "Show all". */
export const PEOPLE_SHOWN = 5;

/**
 * Every word a block says, from the catalogue, and the block as plain text — the version Copy puts on the clipboard
 * and a screen reader reads. One place, so the drawn block and its text never say different things.
 */
export const useAnswerWords = () => {
  const t = useTranslations("assistant.answers");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("navigation");
  const dates = useShortDates();
  const format = useNumberFormat();

  return React.useMemo(() => {
    const value = (v: RowValue | null | undefined) =>
      !v ? "" : v.kind === "text" ? v.text : dates.range(v.start, v.end ?? v.start, { weekday: !v.end || v.end === v.start });
    const figure = (n: number, { unit = "number", currency }: FigureStyle = {}) => format.value(n, unit, currency);
    const cell = (c: TableCell, unit?: FigureStyle["unit"]): string => {
      if (c === null) return "";
      if (Array.isArray(c)) return c.map((a) => figure(a.amount, { unit: "money", currency: a.currency })).join(" · ");
      return typeof c === "number" ? figure(c, { unit }) : c;
    };
    const place = (p: Place) => (p.kind === "theirTimeOff" || p.kind === "rolePeople" ? t(`link.${p.kind}`, { name: p.name ?? "" }) : t(`link.${p.kind}`));
    const pageName = (p: PageBlock): string => (p.name ? p.name : p.page === "setting" && p.setting ? tNav(`settingsMenu.items.${p.setting}`) : t(`page.name.${p.page}`));
    /** The button that opens a page, where the answer has more to it than the page. */
    const openPage = (p: PageBlock): string => t("page.open", { page: p.page, name: pageName(p) });
    const change = (row: ChangeRow) => labelOfChange(tCommon, row as unknown as ScheduledChange);
    const lateBy = (due: string) => Math.max(1, daysBetween(due, isoToday()));
    const hidden = (count: number) => t("hidden", { count });
    const days = (amount: number) => ({ count: amount, amount: formatDayAmount(amount) });

    const plainOf = (block: DataBlock): string => {
      const lines: string[] = [];
      switch (block.kind) {
        case "people":
          for (const r of block.rows.slice(0, PEOPLE_SHOWN)) {
            lines.push([r.name, r.line, r.leftOn ? t("person.left", { date: dates.date(r.leftOn, { weekday: true }) }) : null, value(r.value)].filter(Boolean).join(" · "));
          }
          if (block.hidden) lines.push(hidden(block.hidden));
          if (block.of) lines.push(t("picked", { shown: block.total, total: block.of }));
          if (block.total > PEOPLE_SHOWN) {
            lines.push(t(block.place?.kind === "calendar" ? "showAllInCalendar" : "showAll", { count: block.total }));
          }
          break;
        case "person":
          lines.push([block.name, block.job].filter(Boolean).join(" · "));
          if (block.status) lines.push(t(`person.${block.status.kind}`, { date: dates.date(block.status.date, { weekday: true }) }));
          if (block.manager) lines.push(`${t("person.manager")}: ${block.manager}`);
          if (block.team) lines.push(`${t("person.team")}: ${block.team}`);
          if (block.email) lines.push(`${t("person.email")}: ${block.email}`);
          if (block.hidden) lines.push(t("person.private"));
          break;
        case "number":
          for (const f of block.figures) lines.push(`${figure(f.value, f)} ${f.label}`);
          break;
        case "balance":
          for (const r of block.rows) lines.push(`${r.name}: ${formatDayAmount(r.left)} ${t("balance.daysLeft", { count: r.left })}`);
          if (block.hidden) lines.push(hidden(block.hidden));
          if (block.pending) lines.push(t("balance.pending", { ...days(block.pending.days), policy: block.pending.policy }));
          break;
        case "table":
          lines.push(block.columns.map((c) => c.label).join("\t"));
          for (const row of block.rows) lines.push(row.map((c, i) => cell(c, block.columns[i]?.unit)).join("\t"));
          if (block.totals) lines.push([t("table.total"), ...block.totals.slice(1).map((c, i) => cell(c, block.columns[i + 1]?.unit))].join("\t"));
          break;
        case "chart":
          lines.push(block.title);
          for (const p of block.points) lines.push(`${p.label}: ${figure(p.value, block)}`);
          if (block.other) lines.push(`${t("chart.other")}: ${figure(block.other, block)}`);
          if (block.groups) lines.push(t("table.showing", { shown: block.points.length, total: block.groups }));
          break;
        case "dates":
          for (const r of block.rows) lines.push(`${dates.range(r.date, r.endDate ?? r.date, { weekday: true })} · ${r.name}`);
          break;
        case "help":
          for (const r of block.rows) lines.push(`${r.title} — ${r.summary}`);
          break;
        case "changes":
          for (const r of block.rows) lines.push(`${[r.person, change(r)].filter(Boolean).join(" · ")} · ${t("changes.from", { date: dates.date(r.effectiveAt, { weekday: true }) })}`);
          break;
        case "waiting":
          for (const r of block.rows) lines.push(`${r.name} · ${t("waiting.what", { policy: r.policy, ...days(r.days) })} · ${dates.range(r.start, r.end)}`);
          break;
        case "tasks":
          for (const r of block.rows) {
            const due = r.due ? (r.late ? t("tasks.late", { count: lateBy(r.due) }) : dates.date(r.due, { weekday: true })) : "";
            lines.push([r.title, r.about, due].filter(Boolean).join(" · "));
          }
          break;
        case "teams":
          for (const r of block.rows) {
            const head = r.head ? t("teams.head", { name: r.head }) : null;
            const size = r.size != null ? t("teams.size", { count: r.size }) : null;
            lines.push(`${"  ".repeat(r.depth)}${[r.name, head, size].filter(Boolean).join(" · ")}`);
          }
          break;
        case "page":
          lines.push(pageName(block));
          break;
        case "choices":
          lines.push(block.choices.map((c) => c.label).join(" · "));
          break;
      }
      return lines.join("\n");
    };

    return { t, dates, value, figure, cell, place, pageName, openPage, change, lateBy, hidden, days, plainOf };
  }, [t, tCommon, tNav, dates, format]);
};

export type AnswerWords = ReturnType<typeof useAnswerWords>;
