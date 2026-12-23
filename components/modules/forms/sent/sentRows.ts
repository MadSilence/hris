import type { SendingRow } from "@/models/forms";

export type SentFilter = "ALL" | "OPEN" | "CLOSED";

export type SendingStatus =
  | { kind: "DONE" }
  | { kind: "CLOSED"; on: string }
  | { kind: "DUE"; on: string; soon: boolean }
  | { kind: "OPEN" };

const DAY_MS = 86_400_000;

/** "Done" wins over a due date: everyone answered, so nothing is waiting whatever the date says. */
export const statusOf = (row: SendingRow, today: Date): SendingStatus => {
  if (row.closedAt) return { kind: "CLOSED", on: row.closedAt };
  if (row.recipients > 0 && row.answered >= row.recipients) return { kind: "DONE" };
  if (!row.dueOn) return { kind: "OPEN" };
  const due = new Date(`${row.dueOn}T00:00:00`);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return { kind: "DUE", on: row.dueOn, soon: due.getTime() - start.getTime() <= 2 * DAY_MS };
};

export const isOpen = (row: SendingRow) => !row.closedAt;

/** Reopening keeps the due date it had; one that has passed would close the form again, so a new one is asked for. */
export const needsNewDate = (row: SendingRow, today: string) => row.dueOn !== null && row.dueOn < today;

/** Rows by the month they went out in, newest first; the key is `YYYY-MM` of the reader's own clock. */
export const groupByMonth = (rows: SendingRow[]): { month: string; rows: SendingRow[] }[] => {
  const sorted = [...rows].sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  const groups: { month: string; rows: SendingRow[] }[] = [];
  for (const row of sorted) {
    const d = new Date(row.sentAt);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.rows.push(row);
    else groups.push({ month, rows: [row] });
  }
  return groups;
};

export const filterSendings = (rows: SendingRow[], filter: SentFilter, query: string): SendingRow[] => {
  const q = query.trim().toLocaleLowerCase();
  return rows
    .filter((r) => filter === "ALL" || (filter === "OPEN") === isOpen(r))
    .filter(
      (r) =>
        !q ||
        r.name.toLocaleLowerCase().includes(q) ||
        (r.person?.name ?? "").toLocaleLowerCase().includes(q) ||
        (r.label ?? "").toLocaleLowerCase().includes(q),
    );
};

/** Remind is offered only while the sending takes answers and somebody may still be reminded today. */
export const canRemind = (row: SendingRow) => isOpen(row) && row.remindable > 0;
