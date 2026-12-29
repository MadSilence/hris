import { ConflictError } from "@/components/clients/exceptions";
import { summaryInEnglish } from "../english";

const listTemplates = jest.fn();
const previewStart = jest.fn();
const start = jest.fn();
const getUser = jest.fn();
jest.mock("@/api/modules/lifecycle/services", () => ({
  hrisApiLifecycleService: {
    listTemplates: (...a: unknown[]) => listTemplates(...a),
    previewStart: (...a: unknown[]) => previewStart(...a),
    start: (...a: unknown[]) => start(...a),
  },
}));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({ hrisApiUsersService: { getUser: (...a: unknown[]) => getUser(...a) } }));

import { processStartKind, type ProcessStartArgs } from "./processStart";

const task = (id: string, over: Record<string, unknown> = {}) => ({
  templateItemId: id, title: `Task ${id}`, assigneeUserId: "m", assigneeName: "Hana Ko", assigneeProblem: null, accessProblem: null, dueDate: "2027-01-04", ...over,
});
const plan = (over: Record<string, unknown> = {}) => ({
  templateName: "Engineering", anchorDate: "2027-01-04", hireDateRequired: false, emailRequired: false, manager: { id: "m", name: "Hana Ko" },
  managerProblem: null, mentor: null, mentorProblem: null, mentorTaskCount: 0, emptyFields: [], tasks: [task("a"), task("b")], ...over,
});
const template = (id: string, over: Record<string, unknown> = {}) => ({ id, name: `Template ${id}`, archivedAt: null, ...over });
const args: ProcessStartArgs = { type: "ONBOARDING", personId: "ann" };
const blockedOf = async (over: Partial<ProcessStartArgs> = {}) => (await processStartKind.preview({ ...args, ...over })).blocked;

beforeEach(() => {
  jest.clearAllMocks();
  listTemplates.mockResolvedValue([template("t1"), template("old", { archivedAt: "2026-01-01" })]);
  previewStart.mockResolvedValue(plan());
  start.mockResolvedValue({ id: "proc" });
  getUser.mockImplementation(async (id: string) =>
    id === "ann" ? { id, firstName: "Ann", lastName: "Lee", email: "ann@x.test", accountStatus: "DRAFT" } : { id, firstName: "Dan", lastName: "Roe" });
});

describe("propose_process_start", () => {
  it("shows what the window would start, and starts just that", async () => {
    const chosen = { ...args, doers: [{ taskId: "b", personId: "dan" }] };
    const preview = await processStartKind.preview(chosen);
    expect(preview.blocked).toBeUndefined();
    expect(summaryInEnglish(preview)).toEqual({
      title: "Start the onboarding of Ann Lee",
      changes: [
        { name: "Template", from: "", to: "Engineering" },
        { name: "Start date", from: "", to: "2027-01-04" },
        { name: "Onboarding manager", from: "", to: "Hana Ko" },
        { name: "Tasks", from: "", to: "2 tasks" },
        { name: "Task b", from: "", to: "Dan Roe" },
        { name: "Their link goes to", from: "", to: "ann@x.test" },
      ],
      warnings: [],
    });
    expect(await processStartKind.apply(chosen)).toEqual({ id: "proc", link: "/processes/proc" });
    expect(start).toHaveBeenCalledWith("ann", expect.objectContaining({
      type: "ONBOARDING", templateId: "t1", hireDate: null, email: null, lastDay: null,
      items: [{ templateItemId: "b", removed: false, assigneeKind: "SPECIFIC_USER", assigneeUserId: "dan" }],
    }));
  });

  it("asks which template when there are several, and says when there is none", async () => {
    listTemplates.mockResolvedValue([template("t1"), template("t2")]);
    expect(await blockedOf()).toMatch(/Template t1.*\(t1\).*Template t2.*\(t2\)/);
    listTemplates.mockResolvedValue([]);
    expect(await blockedOf()).toMatch(/no onboarding template/);
    expect(previewStart).not.toHaveBeenCalled();
  });

  it.each([
    ["the start date", { hireDateRequired: true, anchorDate: null }, /start date \(startDate\)/],
    ["the email", { emailRequired: true }, /email address.*\(email\)/],
    ["who runs it", { manager: null }, /managerId/],
    ["another manager", { managerProblem: "BLOCKED" }, /Hana Ko cannot/],
    ["the mentor, or what becomes of their tasks", { mentorTaskCount: 3 }, /mentorId.*3 tasks.*GIVE_TO_MANAGER.*LEAVE_OUT/],
    ["who does a task nobody has", { tasks: [task("a"), task("b", { assigneeUserId: null })] }, /“Task b” \(taskId b\)/],
    ["who does a task somebody cannot", { tasks: [task("a", { assigneeProblem: "BLOCKED" })] }, /“Task a” \(taskId a\)/],
  ])("asks the person for %s rather than guess", async (_what, over, words) => {
    previewStart.mockResolvedValue(plan(over));
    expect(await blockedOf()).toMatch(words);
  });

  it("answers a missing start date and email with the ones given, and lets neither change a known one", async () => {
    previewStart.mockImplementation(async (_id: string, body: { hireDate: string | null }) =>
      plan({ hireDateRequired: true, emailRequired: true, anchorDate: body.hireDate }));
    const given = { startDate: "2027-02-01", email: "a@x.test" };
    expect(await blockedOf(given)).toBeUndefined();
    await processStartKind.apply({ ...args, ...given });
    expect(start).toHaveBeenCalledWith("ann", expect.objectContaining({ hireDate: "2027-02-01", email: "a@x.test" }));

    previewStart.mockResolvedValue(plan());
    expect(await blockedOf({ startDate: "2027-02-01" })).toMatch(/is 2027-01-04; another one is set on their profile/);
    expect(await blockedOf({ email: "other@x.test" })).toMatch(/set on their profile/);
  });

  it("sends an offboarding to the profile while the employment has no end, and gives it no day or mentor of its own", async () => {
    previewStart.mockRejectedValue(new ConflictError("x", { status: 409, code: "LC00050" }));
    expect(await blockedOf({ type: "OFFBOARDING" })).toMatch(/End employment \(\/organization\/people\/ann\)/);
    previewStart.mockReset().mockResolvedValue(plan({ mentorTaskCount: 2 }));
    await processStartKind.apply({ ...args, type: "OFFBOARDING", mentorTasks: "LEAVE_OUT" });
    expect(start).toHaveBeenCalledWith("ann", expect.objectContaining({ lastDay: null, mentorUserId: null, mentorTasks: null }));
  });

  it("leaves every other refusal of the server to the caller", async () => {
    const already = new ConflictError("x", { status: 409, code: "LC00011" });
    previewStart.mockRejectedValue(already);
    await expect(processStartKind.preview(args)).rejects.toBe(already);
  });

  it("goes stale when the plan it showed is no longer the plan", async () => {
    const before = (await processStartKind.preview(args)).fingerprint;
    previewStart.mockResolvedValue(plan({ tasks: [task("a"), task("b", { assigneeUserId: "z" })] }));
    expect((await processStartKind.preview(args)).fingerprint).not.toBe(before);
  });
});
