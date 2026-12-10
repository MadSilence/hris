"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback } from "@/components/desact/avatar";
import { TruncatedText } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import { useDateFormatter } from "@/lib/date";
import { CHART_SIZES, type ChartSize, type ChartTable } from "./chartModel";

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

/**
 * A list of people, or numbers better read than drawn: the person (avatar 24 + name) first, then the columns. A card
 * and a widget show the first rows and fade at the bottom — they never scroll; the opened report lists them all.
 */
export const ReportTable: React.FC<{ table: ChartTable; size?: ChartSize; className?: string }> = ({
  table,
  size = "card",
  className,
}) => {
  const t = useTranslations("reports.chart");
  const formatDate = useDateFormatter();
  const limit = CHART_SIZES[size].tableRows;
  const rows = table.rows.slice(0, limit);
  const cut = table.rows.length > limit || table.total > rows.length;
  const columns = size === "widget" ? table.columns.slice(0, 1) : table.columns.slice(0, 3);
  const cell = (value: string, type?: string) =>
    type === "DATE" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value, { style: "medium" }) : value;

  return (
    <div
      data-chart="TABLE"
      className={cn(
        "w-full overflow-hidden",
        cut && "[mask-image:linear-gradient(to_bottom,black_70%,transparent)]",
        className,
      )}
    >
      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr className="h-9 border-b border-divider text-left">
            {table.rows.some((r) => r.name !== null) ? (
              <th className="px-3 text-hint font-medium text-tertiary">{t("name")}</th>
            ) : null}
            {columns.map((c) => (
              <th key={c.key} className="px-3 text-hint font-medium text-tertiary">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="h-11 border-b border-divider last:border-b-0">
              {row.name !== null ? (
                <td className="px-3">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Avatar className="size-6">
                      <AvatarFallback name={row.name}>{initialsOf(row.name)}</AvatarFallback>
                    </Avatar>
                    <TruncatedText text={row.name} className="text-body font-medium text-primary" />
                  </span>
                </td>
              ) : null}
              {columns.map((c) => (
                <td key={c.key} className="px-3">
                  <TruncatedText text={cell(row.cells[c.key] ?? "", c.type)} className="block text-body text-secondary" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
