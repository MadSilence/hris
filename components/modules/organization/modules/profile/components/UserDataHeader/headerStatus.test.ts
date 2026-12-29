import { accountPillOf, headerActionsOf, nameStatusOf, processStartsOf, setActiveDescriptionKey } from "./headerStatus";
import { translatorFor } from "@/test/nextIntl";
import type { CompanyCalendarAbsenceSpan } from "@/models/calendar";
import type { PersonProcessSummary } from "@/models/lifecycle";
import type { User } from "@/models/user/User";

const today = new Date(2026, 10, 18); // Wed 18 Nov 2026

const leave = (over: Partial<CompanyCalendarAbsenceSpan>): CompanyCalendarAbsenceSpan => ({
  userId: "u1",
  startDate: "2026-11-16",
  endDate: "2026-11-20",
  status: "APPROVED",
  policyName: "Annual leave",
  policyColor: "ocean",
  ...over,
});

/** Beside the name, the first that applies. */
describe("nameStatusOf", () => {
  const active = { status: "ACTIVE", hireDate: "2023-06-19", terminationDate: null };

  it("says Starts before the first day, ahead of everything else", () => {
    expect(nameStatusOf({ status: "PROSPECTIVE", hireDate: "2026-12-01", terminationDate: null },
      { current: leave({}), next: null }, today)).toEqual({ kind: "starts", date: "2026-12-01" });
  });

  it("says Last day while notice is given, before any leave", () => {
    expect(nameStatusOf({ ...active, terminationDate: "2026-11-30" }, { current: leave({}), next: null }, today))
      .toEqual({ kind: "lastDay", date: "2026-11-30" });
  });

  it("says Back on the first working day after the request's own end, in the policy's colour", () => {
    // The request ends Fri 20 Nov: back Mon 23 Nov, not "Off until Fri 20 Nov".
    expect(nameStatusOf(active, { current: leave({ endDate: "2026-11-19", requestEndDate: "2026-11-20" }), next: null }, today))
      .toEqual({ kind: "back", date: "2026-11-23", policy: "Annual leave", color: "ocean" });
  });

  it("counts Back the way the leave card does — the company's week and the person's holidays", () => {
    const monFri = { isNonWorking: (d: Date) => d.getDay() === 0 || d.getDay() === 6, holidays: new Set(["2026-11-23"]) };
    expect(nameStatusOf(active, { current: leave({}), next: null }, today, monFri))
      .toEqual({ kind: "back", date: "2026-11-24", policy: "Annual leave", color: "ocean" });
  });

  it("draws a policy the reader may not see without a name or a colour (Away)", () => {
    const hidden = leave({ policyName: undefined, policyColor: undefined, leaveTypeName: undefined });
    expect(nameStatusOf(active, { current: hidden, next: null }, today))
      .toEqual({ kind: "back", date: "2026-11-23", policy: null, color: null });
  });

  it("names the next leave within 14 days, and not further", () => {
    const soon = leave({ startDate: "2026-11-25", endDate: "2026-11-27" });
    expect(nameStatusOf(active, { current: null, next: soon }, today))
      .toEqual({ kind: "nextLeave", start: "2026-11-25", end: "2026-11-27", policy: "Annual leave", color: "ocean" });
    const far = leave({ startDate: "2026-12-03", endDate: "2026-12-04" });
    expect(nameStatusOf(active, { current: null, next: far }, today)).toBeNull();
  });

  it("is empty otherwise, and when the absences were not read", () => {
    expect(nameStatusOf(active, { current: null, next: null }, today)).toBeNull();
    expect(nameStatusOf(active, undefined, today)).toBeNull();
  });
});

/** The account pill: Active only while the person is active. */
describe("accountPillOf", () => {
  it("is Active for an active person with an account", () => {
    expect(accountPillOf({ status: "ACTIVE", accountStatus: "ACTIVE" })).toEqual({ tone: "approved", word: "active" });
  });

  it("is nothing for a joiner who already has an account", () => {
    expect(accountPillOf({ status: "PROSPECTIVE", accountStatus: "ACTIVE" })).toBeNull();
  });

  it("is Inactive for an archived person, whatever the account", () => {
    expect(accountPillOf({ status: "ARCHIVED", accountStatus: "BLOCKED" })).toEqual({ tone: "inactive", word: "inactive" });
  });

  it("says Draft, Invited and Blocked", () => {
    expect(accountPillOf({ status: "PROSPECTIVE", accountStatus: "DRAFT" })?.word).toBe("draft");
    expect(accountPillOf({ status: "PROSPECTIVE", accountStatus: "INVITED" })?.word).toBe("invited");
    expect(accountPillOf({ status: "ACTIVE", accountStatus: "BLOCKED" })?.word).toBe("blocked");
  });

  it("carries Locked and Login paused", () => {
    expect(accountPillOf({ status: "ACTIVE", accountStatus: "ACTIVE", accountLocked: true })?.word).toBe("locked");
    expect(accountPillOf({ status: "ACTIVE", accountStatus: "ACTIVE", loginRestricted: true })?.word).toBe("signInPaused");
  });
});

// Set to active on a blocked account says the block stays; on any other it promises the login back.
describe("setActiveDescriptionKey", () => {
  const t = translatorFor("organization");

  it("says a blocked account stays blocked", () => {
    expect(t(setActiveDescriptionKey({ accountStatus: "BLOCKED" }), { name: "Anna" }))
      .toBe("Anna is back in the active lists. Their account stays blocked until somebody unblocks it.");
  });

  it("promises the login back to an account that is not blocked", () => {
    expect(t(setActiveDescriptionKey({ accountStatus: "ACTIVE" }), { name: "Anna" }))
      .toBe("Anna is back in the active lists, and can log in again if they had an account.");
  });
});

/** "Start …" in the ⋯ menu follows the processes right on this person, not the profile right. */
describe("processStartsOf", () => {
  const edit = { "PEOPLE.LIFECYCLE_PROCESSES": ["VIEW", "EDIT"] as ("VIEW" | "EDIT")[] };

  it("offers nothing without EDIT on the person's processes, whatever the profile right", () => {
    expect(processStartsOf({ menuStatus: "joining", isOwnProfile: false,
      capabilities: { "PEOPLE.PROFILE": ["VIEW", "EDIT", "MANAGE"], "PEOPLE.LIFECYCLE_PROCESSES": ["VIEW"] } }))
      .toEqual({ onboarding: false, offboarding: false });
  });

  it("offers onboarding to somebody joining, and to a draft", () => {
    expect(processStartsOf({ menuStatus: "joining", isOwnProfile: false, capabilities: edit }))
      .toEqual({ onboarding: true, offboarding: false });
    expect(processStartsOf({ menuStatus: "draft", isOwnProfile: false, capabilities: edit }))
      .toEqual({ onboarding: true, offboarding: false });
  });

  it("offers offboarding only with a termination recorded", () => {
    expect(processStartsOf({ menuStatus: "active", isOwnProfile: false, capabilities: edit }).offboarding).toBe(false);
    expect(processStartsOf({ menuStatus: "active", isOwnProfile: false, capabilities: edit, terminationDate: "2026-12-31" }))
      .toEqual({ onboarding: true, offboarding: true });
  });

  it("still offers offboarding once the leaver is inactive, and nothing else", () => {
    expect(processStartsOf({ menuStatus: "inactive", isOwnProfile: false, capabilities: edit, terminationDate: "2026-11-01" }))
      .toEqual({ onboarding: false, offboarding: true });
  });

  it("does not offer a process of a type already running, and offers it again once that one ended", () => {
    const leaver = { menuStatus: "active" as const, isOwnProfile: false, capabilities: edit, terminationDate: "2026-12-31" };
    const line = (type: PersonProcessSummary["type"], status: PersonProcessSummary["status"]): PersonProcessSummary => ({
      id: type + status, type, status, done: 0, total: 1, overdue: 0, startDate: null, lastDay: null, finishedOn: null,
    });
    expect(processStartsOf(leaver, [line("ONBOARDING", "IN_PROGRESS"), line("OFFBOARDING", "PLANNED")]))
      .toEqual({ onboarding: false, offboarding: false });
    expect(processStartsOf(leaver, [line("OFFBOARDING", "CANCELLED")])).toEqual({ onboarding: true, offboarding: true });
  });

  it("never offers anything on the own profile", () => {
    expect(processStartsOf({ menuStatus: "active", isOwnProfile: true, capabilities: edit, terminationDate: "2026-12-31" }))
      .toEqual({ onboarding: false, offboarding: false });
  });
});

/** The Tasks package's header slot: Starts → Last day → Back → Onboarding · n of m → the next leave. */
describe("nameStatusOf with the person's processes", () => {
  const active = { status: "ACTIVE", hireDate: "2026-11-02", terminationDate: null };
  const onboarding: PersonProcessSummary = {
    id: "p1", type: "ONBOARDING", status: "IN_PROGRESS", done: 4, total: 12, overdue: 3,
    startDate: "2026-11-02", lastDay: null, finishedOn: null,
  };
  const sees = { seesProcesses: true, processes: [onboarding] };
  const blind = { seesProcesses: false, processes: [] };

  it("says Onboarding · 4 of 12 while it runs, for whoever sees the person's processes", () => {
    expect(nameStatusOf(active, null, today, undefined, sees)).toEqual({ kind: "onboarding", done: 4, total: 12 });
  });

  it("puts Starts and Last day before it, and Back too", () => {
    expect(nameStatusOf({ status: "PROSPECTIVE", hireDate: "2026-12-01", terminationDate: null }, null, today, undefined, sees))
      .toEqual({ kind: "starts", date: "2026-12-01" });
    expect(nameStatusOf({ ...active, terminationDate: "2026-12-18" }, null, today, undefined, sees))
      .toEqual({ kind: "lastDay", date: "2026-12-18" });
    expect(nameStatusOf(active, { current: leave({}), next: null }, today, undefined, sees)?.kind).toBe("back");
  });

  it("puts it before a leave within 14 days", () => {
    expect(nameStatusOf(active, { current: null, next: leave({ startDate: "2026-11-23", endDate: "2026-11-27" }) }, today, undefined, sees)?.kind)
      .toBe("onboarding");
  });

  it("says nothing of a finished or cancelled onboarding", () => {
    const finished = { ...onboarding, status: "COMPLETED" as const, finishedOn: "2026-11-16" };
    expect(nameStatusOf(active, null, today, undefined, { seesProcesses: true, processes: [finished] })).toBeNull();
    expect(nameStatusOf(active, null, today, undefined, { seesProcesses: true, processes: [{ ...onboarding, status: "CANCELLED" }] })).toBeNull();
  });

  it("shows none of Starts, Last day or the onboarding to a reader without access to the process", () => {
    expect(nameStatusOf({ status: "PROSPECTIVE", hireDate: "2026-12-01", terminationDate: null }, null, today, undefined, blind)).toBeNull();
    expect(nameStatusOf({ ...active, terminationDate: "2026-12-18" }, null, today, undefined, blind)).toBeNull();
    expect(nameStatusOf(active, null, today, undefined, { seesProcesses: false, processes: [onboarding] })).toBeNull();
  });

  it("still says Back and the next leave to that reader — time off has its own rule", () => {
    expect(nameStatusOf(active, { current: leave({}), next: null }, today, undefined, blind)?.kind).toBe("back");
    expect(nameStatusOf(active, { current: null, next: leave({ startDate: "2026-11-23", endDate: "2026-11-27" }) }, today, undefined, blind)?.kind)
      .toBe("nextLeave");
  });
});

describe("headerActionsOf", () => {
  const all: User["capabilities"] = {
    "PEOPLE.PROFILE": ["VIEW", "EDIT", "MANAGE", "BLOCK"], "PEOPLE.LIFECYCLE_PROCESSES": ["VIEW", "EDIT"],
    "PEOPLE.TIME_OFF": ["VIEW", "MANAGE"], "SETTINGS.IMPERSONATION": ["MANAGE"],
  };
  const reader = { isOwnProfile: false, impersonating: false, isDemo: false, access: null };
  const person = { status: "ACTIVE", accountStatus: "ACTIVE", capabilities: all };
  const offered = (over: Partial<User>, who: Partial<typeof reader> = {}) =>
    Object.entries(headerActionsOf({ ...person, ...over }, { ...reader, ...who })).flatMap(([name, may]) => (may ? [name] : []));

  it.each<[string, Partial<User>, string[]]>([
    ["at work", {}, ["changePhoto", "impersonate", "manageAccount", "startOnboarding", "terminate", "setInactive"]],
    ["with a last day planned", { terminationDate: "2999-01-01" }, ["changePhoto", "impersonate", "manageAccount", "startOnboarding", "startOffboarding", "setInactive"]],
    ["past the last day and still active", { terminationDate: "2020-01-01", employmentEnded: true },
      ["changePhoto", "impersonate", "manageAccount", "startOnboarding", "startOffboarding", "setInactive", "rehire"]],
    ["invited", { accountStatus: "INVITED" }, ["changePhoto", "invite", "manageAccount", "startOnboarding", "cancelInvitation"]],
    ["not invited yet", { accountStatus: "DRAFT" }, ["changePhoto", "invite", "startOnboarding", "delete"]],
    ["to be invited later", { accountStatus: "DRAFT", inviteScheduledFor: "2999-01-01" }, ["changePhoto", "invite", "startOnboarding", "delete", "cancelInvitation"]],
    ["made inactive by hand", { status: "ARCHIVED" }, ["changePhoto", "manageAccount", "rehire", "setActive", "delete"]],
    ["gone after a last day", { status: "ARCHIVED", terminationDate: "2020-01-01", employmentEnded: true }, ["changePhoto", "manageAccount", "startOffboarding", "rehire", "delete"]],
    ["erased", { status: "ARCHIVED", erasedAt: "2020-01-01" }, ["manageAccount"]],
  ])("offers on somebody %s what can act on them", (_who, over, actions) => {
    expect(offered(over).sort()).toEqual([...actions].sort());
  });

  it("invites nobody in a demo", () => {
    expect(offered({ accountStatus: "DRAFT" }, { isDemo: true })).not.toContain("invite");
  });

  it("offers nothing without a right on this person", () => {
    expect(offered({ capabilities: { "PEOPLE.PROFILE": ["VIEW"] } })).toEqual([]);
    expect(offered({ status: "ARCHIVED", capabilities: undefined })).toEqual([]);
  });

  it("offers on one's own profile the photo and the password, and no password while impersonating", () => {
    expect(offered({}, { isOwnProfile: true })).toEqual(["changePhoto", "changeOwnPassword"]);
    expect(offered({}, { isOwnProfile: true, impersonating: true })).toEqual(["changePhoto"]);
  });
});
