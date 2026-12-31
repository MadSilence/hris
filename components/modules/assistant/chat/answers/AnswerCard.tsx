"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight01Icon,
  ArrowRight02Icon,
  Clock01Icon,
  File01Icon,
  SquareLock02Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { REQUEST_PARAM } from "@/components/modules/timeOff/lib/requestLink";
import { formatDayAmount } from "@/models/timeOff/formatDayAmount";
import { cn } from "@/lib/cn";
import { useDisplayLocale } from "@/lib/date";
import type { DataBlock, PeopleRow, TableCell } from "../../model/blocks";
import { CARD_FRAME } from "../cardFrame";
import { BarChart, DonutChart, LineChart } from "./AnswerCharts";
import { PEOPLE_SHOWN, useAnswerWords, type AnswerWords } from "./useAnswerWords";
import { initialsOf } from "@/models/user/personName";

export const Face: React.FC<{ name: string; url?: string | null; className?: string }> = ({ name, url, className }) => (
  <Avatar className={cn("size-8 shrink-0", className)}>
    {url && <AvatarImage src={url} alt="" />}
    <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
  </Avatar>
);

/**
 * The white block an answer's facts sit in. On the Chat screen's wide column it keeps to 440, so a block never
 * stretches into a line of air; in the panel it takes the message's width.
 */
export const AnswerCard: React.FC<{ className?: string; children: React.ReactNode; label?: string }> = ({ className, children, label }) => (
  <div
    role="group"
    aria-label={label}
    className={cn("w-full px-4 py-3 @min-[600px]/thread:max-w-[440px]", CARD_FRAME, className)}
  >
    {children}
  </div>
);

/** A row counted but never named: the reader may not see it. */
const HiddenRow: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex min-h-11 items-center gap-3 text-label font-normal text-secondary">
    <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-mist">
      <Icon icon={SquareLock02Icon} size="sm" className="size-3.5" />
    </span>
    {text}
  </div>
);

const profileHref = (id: string) => `/organization/people/${encodeURIComponent(id)}`;

/**
 * A row whose person the tools named opens their profile; a row drawn without an id is only words. In the panel the
 * value sits on the right; across the Chat screen's wide column it joins the line under the name, as the rows run the
 * column's width.
 */
const PersonListRow: React.FC<{ row: PeopleRow; w: AnswerWords; onNavigate?: () => void }> = ({ row, w, onNavigate }) => {
  const left = Boolean(row.leftOn);
  const value = row.value ? w.value(row.value) : null;
  const body = (
    <>
      <Face name={row.name} url={row.avatarUrl} className={cn("@min-[600px]/thread:size-7", left && "opacity-55")} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn("truncate text-body font-medium", left ? "text-secondary" : "text-primary")}>{row.name}</span>
        {left && row.leftOn ? (
          <span className="truncate text-hint text-tertiary">{w.t("person.left", { date: w.dates.date(row.leftOn, { weekday: true }) })}</span>
        ) : (
          (row.line || value) && (
            <span className="flex min-w-0 items-center gap-1.5 text-label font-normal text-secondary">
              {row.dot && <PolicyMarker color={row.dot} size="sm" />}
              <span className="truncate">
                {row.line}
                {value && (
                  <span className="hidden text-tertiary @min-[600px]/thread:inline">
                    {row.line ? " · " : ""}
                    {value}
                  </span>
                )}
              </span>
            </span>
          )
        )}
      </span>
      {value && (
        <span className="ml-3 shrink-0 text-right text-label font-normal text-primary @min-[440px]/thread:ml-6 @min-[600px]/thread:hidden">
          {value}
        </span>
      )}
    </>
  );
  const rowLine = "border-divider @min-[600px]/thread:border-b @min-[600px]/thread:py-1.5 @min-[600px]/thread:last:border-b-0";
  return (
    <li className={rowLine}>
      {row.id ? (
        <Link
          href={profileHref(row.id)}
          onClick={onNavigate}
          className="-mx-2 flex min-h-12 items-center gap-3 rounded-control px-2 no-underline outline-none hover:bg-subtle focus-visible:shadow-focus @min-[600px]/thread:min-h-10 @min-[600px]/thread:gap-2.5"
        >
          {body}
        </Link>
      ) : (
        <div className="flex min-h-12 items-center gap-3 @min-[600px]/thread:min-h-10 @min-[600px]/thread:gap-2.5">{body}</div>
      )}
    </li>
  );
};

/** The rest of a long list is in the place the message's button opens; the card itself has no way out. */
const PeopleView: React.FC<{ block: Extract<DataBlock, { kind: "people" }>; w: AnswerWords; onNavigate?: () => void }> = ({ block, w, onNavigate }) => (
  <AnswerCard
    label={w.plainOf(block)}
    className="@min-[600px]/thread:max-w-none @min-[600px]/thread:rounded-none @min-[600px]/thread:border-0 @min-[600px]/thread:bg-transparent @min-[600px]/thread:px-0 @min-[600px]/thread:py-0 @min-[600px]/thread:shadow-none"
  >
    <ul className="flex flex-col">
      {block.rows.slice(0, PEOPLE_SHOWN).map((row, i) => (
        <PersonListRow key={`${row.id ?? row.name}-${i}`} row={row} w={w} onNavigate={onNavigate} />
      ))}
    </ul>
    {block.hidden > 0 && <HiddenRow text={w.hidden(block.hidden)} />}
    {block.of ? <p className="mt-2 text-hint text-tertiary">{w.t("picked", { shown: block.total, total: block.of })}</p> : null}
    {/* Who is out across a period is a calendar question: the rest of the list is the calendar on that period. */}
    {block.total > PEOPLE_SHOWN && block.place?.kind === "calendar" && (
      <Link
        href={block.place.href}
        onClick={onNavigate}
        className="mt-1 flex h-8 items-center justify-center gap-1.5 rounded-control text-label font-medium text-accent-text no-underline outline-none hover:bg-subtle focus-visible:shadow-focus"
      >
        {w.t("showAllInCalendar", { count: block.total })}
        <Icon icon={ArrowRight02Icon} size="sm" />
      </Link>
    )}
  </AnswerCard>
);

const Fact: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <>
    <dt className="text-tertiary">{label}</dt>
    <dd className="min-w-0 break-words text-primary">{children}</dd>
  </>
);

const PersonView: React.FC<{ block: Extract<DataBlock, { kind: "person" }>; w: AnswerWords }> = ({ block, w }) => {
  const left = block.status?.kind === "left";
  return (
    <AnswerCard label={w.plainOf(block)} className="py-4">
      <div className="flex items-center gap-3">
        <Face name={block.name} url={block.avatarUrl} className={cn("size-11", left && "opacity-55")} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-card-title text-primary">{block.name}</span>
          {block.job && <span className="truncate text-label font-normal text-tertiary">{block.job}</span>}
          {block.status && (
            <span className="truncate text-hint text-tertiary">
              {w.t(`person.${block.status.kind}`, { date: w.dates.date(block.status.date, { weekday: true }) })}
            </span>
          )}
        </span>
      </div>
      {(block.manager || block.team || block.email) && (
        <dl className="mt-4 grid grid-cols-[96px_1fr] gap-x-3 gap-y-2 text-label font-normal">
          {block.manager && (
            <Fact label={w.t("person.manager")}>
              <span className="flex min-w-0 items-center gap-1.5">
                <Face name={block.manager} className="size-4.5" />
                <span className="truncate">{block.manager}</span>
              </span>
            </Fact>
          )}
          {block.team && <Fact label={w.t("person.team")}>{block.team}</Fact>}
          {block.email && <Fact label={w.t("person.email")}>{block.email}</Fact>}
        </dl>
      )}
      {block.hidden && (
        <p className="mt-3 flex items-center gap-1.5 text-hint text-tertiary">
          <Icon icon={SquareLock02Icon} size="sm" className="size-3.5" />
          {w.t("person.private")}
        </p>
      )}
    </AnswerCard>
  );
};

const NumberView: React.FC<{ block: Extract<DataBlock, { kind: "number" }>; w: AnswerWords }> = ({ block, w }) => {
  const asOf = block.from && block.to ? w.dates.range(block.from, block.to) : block.asOf ? w.t("number.today", { date: w.dates.date(block.asOf) }) : null;
  return (
    <AnswerCard label={w.plainOf(block)}>
      <div className={cn("grid gap-4", block.figures.length === 1 ? "grid-cols-1" : block.figures.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
        {block.figures.map((f, i) => (
          <div key={i} className="flex min-w-0 flex-col">
            <span className="font-heading text-number font-semibold text-primary tabular-nums">{w.figure(f.value, f)}</span>
            <span className="text-body text-secondary">{f.label}</span>
          </div>
        ))}
      </div>
      {asOf && <p className="mt-3 text-hint text-tertiary">{asOf}</p>}
    </AnswerCard>
  );
};

const BalanceView: React.FC<{ block: Extract<DataBlock, { kind: "balance" }>; w: AnswerWords }> = ({ block, w }) => (
  <AnswerCard label={w.plainOf(block)}>
    <ul className="flex flex-col">
      {block.rows.map((row, i) => (
        <li key={`${row.name}-${i}`} className="flex min-h-13 items-center gap-3">
          <PolicyMarker color={row.dot} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-body font-medium text-primary">{row.name}</span>
            {row.until && <span className="text-hint text-tertiary">{w.t("balance.until", { date: w.dates.date(row.until) })}</span>}
          </span>
          <span className="flex shrink-0 items-baseline gap-1.5">
            <span className="font-heading text-section-title text-primary tabular-nums">{formatDayAmount(row.left)}</span>
            <span className="text-label font-normal text-tertiary">{w.t("balance.daysLeft", { count: row.left })}</span>
          </span>
        </li>
      ))}
    </ul>
    {block.hidden > 0 && <HiddenRow text={w.hidden(block.hidden)} />}
    {block.pending && (
      <p className="mt-2.5 flex items-start gap-2 text-label font-normal text-status-pending-text">
        <Icon icon={Clock01Icon} size="sm" className="mt-px shrink-0" />
        {w.t("balance.pending", { ...w.days(block.pending.days), policy: block.pending.policy })}
      </p>
    )}
  </AnswerCard>
);

const TABLE_ROWS = 6;

const TableView: React.FC<{ block: Extract<DataBlock, { kind: "table" }>; w: AnswerWords }> = ({ block, w }) => {
  if (block.rows.length === 0) {
    return (
      <AnswerCard label={w.t("table.nobody")}>
        <p className="flex items-center gap-2 text-body text-secondary">
          <Icon icon={UserGroupIcon} size="md" className="text-tertiary" />
          {w.t("table.nobody")}
        </p>
      </AnswerCard>
    );
  }
  const rows = block.rows.slice(0, TABLE_ROWS);
  const cell = (value: TableCell, column: (typeof block.columns)[number] | undefined, key: number) => (
    <td key={key} className={cn("px-0 py-1.75 pr-3 last:pr-0", column?.numeric && "text-right tabular-nums")}>
      {w.cell(value, column?.unit)}
    </td>
  );
  return (
    <AnswerCard label={w.plainOf(block)}>
      <table className="w-full text-label font-normal text-primary">
        <thead>
          <tr>
            {block.columns.map((c, i) => (
              <th key={i} className={cn("pb-1.5 pr-3 text-hint font-medium text-tertiary last:pr-0", c.numeric ? "text-right" : "text-left")}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-subtle">
          {rows.map((row, r) => (
            <tr key={r}>{row.map((value, i) => cell(value, block.columns[i], i))}</tr>
          ))}
        </tbody>
        {block.totals && (
          <tfoot className="border-t border-divider font-semibold">
            <tr>
              {block.totals.map((value, i) => cell(i === 0 ? w.t("table.total") : value, block.columns[i], i))}
            </tr>
          </tfoot>
        )}
      </table>
      {block.totalRows > rows.length && (
        <p className="mt-2 text-hint text-tertiary">{w.t("table.showing", { shown: rows.length, total: block.totalRows })}</p>
      )}
    </AnswerCard>
  );
};

const ChartView: React.FC<{ block: Extract<DataBlock, { kind: "chart" }>; w: AnswerWords }> = ({ block, w }) => (
  <AnswerCard label={w.plainOf(block)}>
    <p className="mb-3 truncate text-label font-semibold text-primary">{block.title}</p>
    {block.chart === "bar" && <BarChart points={block.points} other={block.other} otherLabel={w.t("chart.other")} write={(n) => w.figure(n, block)} />}
    {block.chart === "line" && <LineChart points={block.points} write={(n) => w.figure(n, block)} />}
    {block.chart === "donut" && (
      <DonutChart
        points={block.points}
        other={block.other}
        words={{ other: w.t("chart.other"), measure: block.title, share: w.t("chart.share") }}
        write={(n) => w.figure(n, block)}
      />
    )}
    {block.groups ? (
      <p className="mt-2 text-hint text-tertiary">{w.t("table.showing", { shown: block.points.length, total: block.groups })}</p>
    ) : null}
  </AnswerCard>
);

const DatesView: React.FC<{ block: Extract<DataBlock, { kind: "dates" }>; w: AnswerWords }> = ({ block, w }) => {
  const locale = useDisplayLocale();
  const weekday = (iso: string) => new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(`${iso}T00:00:00`));
  return (
    <AnswerCard label={w.plainOf(block)}>
      <ul className="flex flex-col">
        {block.rows.map((row, i) => {
          const day = new Date(`${row.date}T00:00:00`);
          const month = new Intl.DateTimeFormat(locale, { month: "short" }).format(day).replace(/\.$/, "");
          const line = [weekday(row.date), row.halfDay ? w.t("dates.halfDay") : null, row.calendar].filter(Boolean).join(" · ");
          return (
            <li key={`${row.date}-${i}`} className="flex min-h-15 items-center gap-3">
              <span aria-hidden className="flex h-12 w-11 shrink-0 flex-col items-center justify-center rounded-popover border border-divider">
                <span className="text-hint font-semibold text-accent-text">{month}</span>
                <span className="font-heading text-section-title text-primary">{day.getDate()}</span>
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-body font-medium text-primary">{row.name}</span>
                <span className="truncate text-label font-normal text-secondary">{line}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </AnswerCard>
  );
};

const HelpView: React.FC<{ block: Extract<DataBlock, { kind: "help" }>; w: AnswerWords; onHelp: (slug: string) => void }> = ({ block, w, onHelp }) => (
  <div className="flex w-full flex-col gap-1.5">
    <span className="text-hint text-tertiary">{w.t("help.from")}</span>
    <AnswerCard label={w.plainOf(block)} className="px-2 py-2">
      <ul className="flex flex-col gap-1">
        {block.rows.map((row) => (
          <li key={row.slug}>
            <button
              type="button"
              onClick={() => onHelp(row.slug)}
              className="flex w-full items-center gap-3 rounded-popover px-2 py-1.5 text-left outline-none hover:bg-mist focus-visible:shadow-focus"
            >
              <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-control bg-accent-subtle text-accent-text">
                <Icon icon={File01Icon} size="sm" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-body font-medium text-primary">{row.title}</span>
                <span className="truncate text-label font-normal text-tertiary">{row.summary}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </AnswerCard>
  </div>
);

/** Only scheduled changes reach an answer, and never who made them. */
const ChangesView: React.FC<{ block: Extract<DataBlock, { kind: "changes" }>; w: AnswerWords }> = ({ block, w }) => (
  <AnswerCard label={w.plainOf(block)}>
    <ol className="flex flex-col">
      {block.rows.map((row, i) => (
        <li key={i} className="relative flex gap-3 pb-3 last:pb-0">
          <span aria-hidden className="relative flex w-2.5 shrink-0 justify-center pt-1.5">
            <span className="size-2.5 rounded-pill border-2 border-chart-1 bg-card" />
            {i < block.rows.length - 1 && <span className="absolute top-5 bottom-0 w-px bg-divider" />}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-body font-medium text-primary">{row.person ? `${row.person} · ${w.change(row)}` : w.change(row)}</span>
              <StatusBadge status="scheduled" size="sm" label={w.t("changes.scheduled")} />
            </span>
            <span className="text-hint text-tertiary">{w.t("changes.from", { date: w.dates.date(row.effectiveAt, { weekday: true }) })}</span>
          </span>
        </li>
      ))}
    </ol>
  </AnswerCard>
);

/** A request waiting on the reader opens in its own window over the page they are on. */
const WaitingView: React.FC<{ block: Extract<DataBlock, { kind: "waiting" }>; w: AnswerWords }> = ({ block, w }) => {
  const router = useRouter();
  const pathname = usePathname();
  const open = (requestId: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set(REQUEST_PARAM, requestId);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };
  return (
    <AnswerCard label={w.plainOf(block)} className="px-2 py-2">
      <ul className="flex flex-col">
        {block.rows.map((row) => (
          <li key={row.requestId}>
            <button
              type="button"
              onClick={() => open(row.requestId)}
              className="group flex min-h-13 w-full items-center gap-3 rounded-popover px-2 text-left outline-none hover:bg-mist focus-visible:shadow-focus"
            >
              <Face name={row.name} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-body font-medium text-primary">{row.name}</span>
                <span className="flex min-w-0 items-center gap-1.5 text-label font-normal text-secondary">
                  {row.dot && <PolicyMarker color={row.dot} size="sm" />}
                  <span className="truncate">{w.t("waiting.what", { policy: row.policy, ...w.days(row.days) })}</span>
                </span>
              </span>
              <span className="shrink-0 text-label text-primary">{w.dates.range(row.start, row.end, { weekday: row.start === row.end })}</span>
              <Icon icon={ArrowRight01Icon} size="sm" className="shrink-0 text-tertiary opacity-0 group-hover:opacity-100" />
            </button>
          </li>
        ))}
      </ul>
    </AnswerCard>
  );
};

const TasksView: React.FC<{ block: Extract<DataBlock, { kind: "tasks" }>; w: AnswerWords; onNavigate?: () => void }> = ({ block, w, onNavigate }) => (
  <AnswerCard label={w.plainOf(block)} className="px-2 py-2">
    <ul className="flex flex-col">
      {block.rows.map((row, i) => (
        <li key={`${row.title}-${i}`}>
          <Link
            href="/tasks"
            onClick={onNavigate}
            className="group flex min-h-12 items-center gap-3 rounded-popover px-2 no-underline outline-none hover:bg-mist focus-visible:shadow-focus"
          >
            <span aria-hidden className="size-4.5 shrink-0 rounded-pill border-[1.5px] border-strong" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-body font-medium text-primary">{row.title}</span>
              {row.about && <span className="truncate text-label font-normal text-tertiary">{row.about}</span>}
            </span>
            {row.due && (
              <span className={cn("shrink-0 text-label", row.late ? "font-medium text-status-declined-text" : "font-normal text-primary")}>
                {row.late ? w.t("tasks.late", { count: w.lateBy(row.due) }) : w.dates.date(row.due, { weekday: true })}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  </AnswerCard>
);

const TEAM_INDENT = ["", "pl-7", "pl-14"] as const;

const TeamsView: React.FC<{ block: Extract<DataBlock, { kind: "teams" }>; w: AnswerWords }> = ({ block, w }) => (
  <AnswerCard label={w.plainOf(block)}>
    <ul className="flex flex-col">
      {block.rows.map((row, i) => (
        <li key={`${row.name}-${i}`} className={cn("flex min-h-12 items-center gap-3", TEAM_INDENT[row.depth])}>
          <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-control bg-mist text-secondary">
            <Icon icon={UserGroupIcon} size="sm" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-body font-medium text-primary">{row.name}</span>
            {row.head && <span className="truncate text-label font-normal text-tertiary">{w.t("teams.head", { name: row.head })}</span>}
          </span>
          {row.size != null && <span className="shrink-0 text-label font-normal text-secondary">{w.t("teams.size", { count: row.size })}</span>}
        </li>
      ))}
    </ul>
  </AnswerCard>
);

type DataBlockViewProps = { block: DataBlock; onHelp: (slug: string) => void; onNavigate?: () => void };

/** One block of facts, drawn by its kind. The page card and the choices are drawn by the message. */
export const DataBlockView: React.FC<DataBlockViewProps> = ({ block, onHelp, onNavigate }) => {
  const w = useAnswerWords();
  switch (block.kind) {
    case "people":
      return <PeopleView block={block} w={w} onNavigate={onNavigate} />;
    case "person":
      return <PersonView block={block} w={w} />;
    case "number":
      return <NumberView block={block} w={w} />;
    case "balance":
      return <BalanceView block={block} w={w} />;
    case "table":
      return <TableView block={block} w={w} />;
    case "chart":
      return <ChartView block={block} w={w} />;
    case "dates":
      return <DatesView block={block} w={w} />;
    case "help":
      return <HelpView block={block} w={w} onHelp={onHelp} />;
    case "changes":
      return <ChangesView block={block} w={w} />;
    case "waiting":
      return <WaitingView block={block} w={w} />;
    case "tasks":
      return <TasksView block={block} w={w} onNavigate={onNavigate} />;
    case "teams":
      return <TeamsView block={block} w={w} />;
    case "page":
    case "choices":
      return null;
    default: {
      const unshown: never = block;
      return unshown;
    }
  }
};
