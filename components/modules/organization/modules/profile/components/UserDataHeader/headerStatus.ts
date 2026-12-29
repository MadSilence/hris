import type { StatusTone } from "@/components/ui/StatusBadge";
import type { CompanyCalendarAbsenceSpan, CompanyCalendarAbsenceSummary } from "@/models/calendar";
import type { User } from "@/models/user/User";
import type { PersonProcessSummary } from "@/models/lifecycle";
import { dateToISO, isoToDate, localToday } from "@/lib/date";
import { canBeInvited, isActiveStatus, isProspectiveStatus } from "@/models/user/status";
import { type EffectiveAccess, mayChooseDelegateFor } from "@/models/access";
import { backOn } from "@/components/modules/timeOff/lib/leaveDays";
import { nonWorkingDayTest } from "@/components/modules/calendar/lib/dateRange";

/** What "Back {date}" is counted from: the company's working week and the person's own holidays. */
export type ReturnDays = { isNonWorking: (d: Date) => boolean; holidays: ReadonlySet<string> };

/** How far ahead the next leave is named beside the name. */
export const NEXT_LEAVE_DAYS = 14;

/**
 * The one thing said beside the name, the first that applies. A leave the reader may not see the policy of is gray,
 * "Away". Somebody off today is "Back {first working day after}" (as `backOn` counts it), never "Off until".
 */
export type NameStatus =
  | { kind: "starts"; date: string }
  | { kind: "lastDay"; date: string }
  | { kind: "onboarding"; done: number; total: number }
  | { kind: "back"; date: string; policy: string | null; color: string | null }
  | { kind: "nextLeave"; start: string; end: string; policy: string | null; color: string | null };

const policyOf = (absence: CompanyCalendarAbsenceSpan) => ({
  policy: absence.policyName ?? absence.leaveTypeName ?? null,
  color: absence.policyName || absence.leaveTypeName ? absence.policyColor ?? null : null,
});

const daysBetween = (fromIso: string, toIso: string): number =>
  Math.round((Date.UTC(...ymd(toIso)) - Date.UTC(...ymd(fromIso))) / 86_400_000);

const ymd = (iso: string): [number, number, number] => {
  const d = isoToDate(iso.slice(0, 10));
  return [d.getFullYear(), d.getMonth(), d.getDate()];
};

/**
 * The person's processes as the slot knows them. Starts, Last day and "Onboarding · 4 of 12" are only for a reader with
 * `PEOPLE.LIFECYCLE_PROCESSES` VIEW on this person (the server's answer). Left out, Starts and Last day show for
 * everybody and onboarding for nobody.
 */
export type HeaderProcessView = { seesProcesses: boolean; processes: PersonProcessSummary[] };

/** A running onboarding — the one process the slot counts ("Onboarding · 4 of 12"). */
const runningOnboarding = (processes: PersonProcessSummary[]) =>
  processes.find((p) => p.type === "ONBOARDING" && p.status !== "COMPLETED" && p.status !== "CANCELLED" && p.total > 0);

export const nameStatusOf = (
  user: Pick<User, "status" | "hireDate" | "terminationDate">,
  absences: CompanyCalendarAbsenceSummary | null | undefined,
  today: Date = localToday(),
  returnDays: ReturnDays = { isNonWorking: nonWorkingDayTest(), holidays: new Set() },
  process?: HeaderProcessView,
): NameStatus | null => {
  const todayIso = dateToISO(today);
  const seesProcess = process ? process.seesProcesses : true;
  const hire = user.hireDate?.slice(0, 10);
  if (seesProcess && isProspectiveStatus(user.status) && hire && hire > todayIso) return { kind: "starts", date: hire };

  const last = user.terminationDate ? String(user.terminationDate).slice(0, 10) : null;
  if (seesProcess && last && (user.status ?? "").toUpperCase() !== "ARCHIVED" && last >= todayIso) return { kind: "lastDay", date: last };

  const current = absences?.current;
  if (current) {
    const lastOff = (current.requestEndDate ?? current.endDate).slice(0, 10);
    return { kind: "back", date: backOn(lastOff, returnDays.isNonWorking, returnDays.holidays), ...policyOf(current) };
  }

  const onboarding = process?.seesProcesses ? runningOnboarding(process.processes) : undefined;
  if (onboarding) return { kind: "onboarding", done: onboarding.done, total: onboarding.total };

  const next = absences?.next;
  if (next) {
    const start = next.requestStartDate ?? next.startDate;
    const ahead = daysBetween(todayIso, start);
    if (ahead > 0 && ahead <= NEXT_LEAVE_DAYS) {
      return { kind: "nextLeave", start, end: next.requestEndDate ?? next.endDate, ...policyOf(next) };
    }
  }
  return null;
};

/**
 * The account pill on the right: Active only while the person
 * is active — not for a draft, a joiner or an archived person. Locked and Login paused live in it too.
 */
export type AccountPill = {
  tone: StatusTone;
  word: "active" | "inactive" | "invited" | "draft" | "blocked" | "locked" | "signInPaused";
};

export const accountPillOf = (
  user: Pick<User, "status" | "accountStatus" | "accountLocked" | "loginRestricted">,
): AccountPill | null => {
  if ((user.status ?? "").toUpperCase() === "ARCHIVED") return { tone: "inactive", word: "inactive" };
  switch (user.accountStatus) {
    case "BLOCKED":
      return { tone: "declined", word: "blocked" };
    case "DRAFT":
      return { tone: "draft", word: "draft" };
    case "INVITED":
      return { tone: "pending", word: "invited" };
  }
  if (user.accountLocked) return { tone: "declined", word: "locked" };
  if (user.loginRestricted) return { tone: "pending", word: "signInPaused" };
  if (user.accountStatus === "ACTIVE" && isActiveStatus(user.status)) return { tone: "approved", word: "active" };
  return null;
};

/** Set to active brings an inactive person back, but a blocked account stays blocked: the line does not promise a login. */
export const setActiveDescriptionKey = (
  user: Pick<User, "accountStatus">,
): "profile.setActive.description" | "profile.setActive.descriptionBlocked" =>
  user.accountStatus === "BLOCKED" ? "profile.setActive.descriptionBlocked" : "profile.setActive.description";

/** The ⋯ menu's status of a person. */
export type MenuStatus = "draft" | "joining" | "active" | "inactive";

/**
 * Which "Start …" items the ⋯ menu offers: PEOPLE.LIFECYCLE_PROCESSES EDIT on this person (the per-target
 * `capabilities`), never the profile right. Onboarding is for anybody not leaving, a draft included; offboarding needs
 * the termination recorded. Java refuses a second open offboarding itself.
 */
export const processStartsOf = (
  person: { menuStatus: MenuStatus; isOwnProfile: boolean; capabilities?: User["capabilities"]; terminationDate?: string | null },
  processes: PersonProcessSummary[] = [],
): { onboarding: boolean; offboarding: boolean } => {
  const may = !person.isOwnProfile && (person.capabilities?.["PEOPLE.LIFECYCLE_PROCESSES"] ?? []).includes("EDIT");
  const s = person.menuStatus;
  // One open process of a type at a time: the start window would only refuse a second.
  const running = (type: PersonProcessSummary["type"]) =>
    processes.some((p) => p.type === type && (p.status === "PLANNED" || p.status === "IN_PROGRESS"));
  return {
    onboarding: may && (s === "draft" || s === "joining" || s === "active") && !running("ONBOARDING"),
    offboarding: may && (s === "active" || s === "inactive") && Boolean(person.terminationDate) && !running("OFFBOARDING"),
  };
};

type HeaderPerson = Pick<User, "status" | "accountStatus" | "terminationDate" | "employmentEnded" | "erasedAt" | "inviteScheduledFor" | "capabilities">;

/** Who is looking: a right they hold over somebody else offers nothing on this person. */
export type HeaderReader = {
  isOwnProfile: boolean;
  impersonating: boolean;
  isDemo: boolean;
  access: EffectiveAccess | null;
};

/** The ⋯ menu's status; Active also with a last day ahead, Inactive by hand or after the last day. */
export const menuStatusOf = (user: Pick<User, "status" | "accountStatus">): MenuStatus => {
  if ((user.status ?? "").toUpperCase() === "ARCHIVED") return "inactive";
  if (user.accountStatus === "DRAFT") return "draft";
  return user.accountStatus === "INVITED" ? "joining" : "active";
};

/** The last day has passed and the person is still active: nothing left to end, only to close or start again. */
export const isEmploymentEnded = (user: Pick<User, "status" | "accountStatus" | "employmentEnded">): boolean =>
  Boolean(user.employmentEnded) && menuStatusOf(user) !== "inactive";

/** What the header offers this reader on this person: each only where it can act. */
export const headerActionsOf = (
  user: HeaderPerson,
  { isOwnProfile, impersonating, isDemo, access }: HeaderReader,
  processes: PersonProcessSummary[] = [],
) => {
  const status = menuStatusOf(user);
  const inactive = status === "inactive";
  const holds = (resource: string, action: "EDIT" | "MANAGE" | "BLOCK") =>
    (user.capabilities?.[resource] ?? []).includes(action);
  const erased = Boolean(user.erasedAt);
  const manages = !isOwnProfile && holds("PEOPLE.PROFILE", "MANAGE");
  const { onboarding, offboarding } = processStartsOf({
    menuStatus: status, isOwnProfile, capabilities: user.capabilities, terminationDate: user.terminationDate,
  }, processes);

  // Whatever the eligible-for-re-hire mark says; an erased leaver is nobody to bring back.
  const rehire = manages && !erased && (inactive || isEmploymentEnded(user));
  return {
    changePhoto: !erased && (isOwnProfile || holds("PEOPLE.PROFILE", "EDIT")),
    // A demo's people are samples, and the server refuses to invite them.
    invite: manages && !inactive && canBeInvited(user.accountStatus) && !isDemo,
    // Somebody with an open account to log in to; the server says whether all their rights are inside the reader's.
    impersonate: !isOwnProfile && status === "active" && user.accountStatus === "ACTIVE" && holds("SETTINGS.IMPERSONATION", "MANAGE"),
    // A draft has no account to manage, and nobody may block themselves.
    manageAccount: !isOwnProfile && status !== "draft" && holds("PEOPLE.PROFILE", "BLOCK"),
    // One's own delegate is picked in one's preferences.
    chooseDelegate: !isOwnProfile && status === "active" && mayChooseDelegateFor(access, user.capabilities?.["PEOPLE.TIME_OFF"] ?? []),
    // While impersonating, the human at the keyboard has no password of this person's to type.
    changeOwnPassword: isOwnProfile && !impersonating,
    startOnboarding: onboarding,
    startOffboarding: offboarding,
    // Employment is ended once: a termination date is written when the ending is planned, and takes effect the day after it.
    terminate: manages && status === "active" && !user.terminationDate && !user.employmentEnded,
    // Archives without a termination: a person who never worked, or was added by mistake.
    setInactive: manages && status === "active",
    rehire,
    // Only for somebody made inactive without a last day: there is no employment to close.
    setActive: rehire && inactive && !user.terminationDate,
    delete: manages && !erased && (status === "draft" || inactive),
    // A planned invitation is withdrawn; one already sent stops working.
    cancelInvitation: manages && !inactive && (Boolean(user.inviteScheduledFor) || status === "joining"),
  };
};
