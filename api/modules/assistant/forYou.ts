import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { displayName } from "@/models/user/personName";

/**
 * What noddo noticed for the person today, worded by the screen. Each kind is one thing that waits on them; a kind
 * with nothing to say is left out, and a source that fails says nothing rather than failing the rest.
 */
export type ForYouCard =
  | { kind: "approvals"; count: number; names: string[] }
  | { kind: "overdue"; count: number; first: string }
  | { kind: "nextDue"; title: string; date: string };

export const FOR_YOU_MAX = 3;

/** How many requesters the approvals card names; the rest are in the count. */
const NAMED = 3;

const approvals = async (): Promise<ForYouCard | null> => {
  const waiting = await hrisTimeOffRequestsService.listAwaitingMe();
  if (waiting.length === 0) return null;
  const ids = [...new Set(waiting.map((r) => r.userId))].slice(0, NAMED);
  const names = await Promise.all(ids.map((id) => hrisApiUsersService.getUser(id).then(displayName, () => null)));
  return { kind: "approvals", count: waiting.length, names: names.filter((n): n is string => Boolean(n)) };
};

const tasks = async (): Promise<ForYouCard[]> => {
  const page = await hrisApiLifecycleService.tasksPage({ view: "MINE" });
  const open = page.tasks.filter((t) => t.status === "OPEN" && t.dueDate);
  const overdue = open.filter((t) => t.dueReached).sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  const coming = open.filter((t) => !t.dueReached).sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  const cards: ForYouCard[] = [];
  if (overdue.length > 0) cards.push({ kind: "overdue", count: overdue.length, first: overdue[0].title });
  if (coming.length > 0) cards.push({ kind: "nextDue", title: coming[0].title, date: coming[0].dueDate as string });
  return cards;
};

const quietly = async <T>(source: () => Promise<T>, nothing: T): Promise<T> => {
  try {
    return await source();
  } catch {
    return nothing;
  }
};

export const forYouToday = async (): Promise<ForYouCard[]> => {
  const [waiting, mine] = await Promise.all([quietly(approvals, null), quietly(tasks, [] as ForYouCard[])]);
  return [...(waiting ? [waiting] : []), ...mine].slice(0, FOR_YOU_MAX);
};
