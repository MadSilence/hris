/**
 * @jest-environment node
 */
const listProcesses = jest.fn();
const getProcess = jest.fn();
const search = jest.fn();
const page = jest.fn();
const sectionSignings = jest.fn();
const waitingOnMe = jest.fn();
jest.mock("@/api/modules/lifecycle/services", () => ({
  hrisApiLifecycleService: { listProcesses: (...a: unknown[]) => listProcesses(...a), getProcess: (...a: unknown[]) => getProcess(...a) },
}));
jest.mock("@/api/modules/hub/services", () => ({
  hrisApiHubService: { search: (...a: unknown[]) => search(...a), page: (...a: unknown[]) => page(...a) },
}));
jest.mock("@/api/modules/signing/services", () => ({
  hrisApiSigningService: { sectionSignings: (...a: unknown[]) => sectionSignings(...a) },
}));
jest.mock("@/api/modules/notifications/services", () => ({
  hrisNotificationsService: { waitingOnMe: (...a: unknown[]) => waitingOnMe(...a) },
}));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: { getUser: async () => ({ firstName: "Ann", lastName: "Doe" }) },
}));
jest.mock("./names", () => ({ ...jest.requireActual("./names"), policyNames: async () => Object.assign(() => "Annual leave", { color: () => null }) }));

import { runOperation } from "../registry";

const PERSON = "11111111-1111-4111-8111-111111111111";
const PAGE = "22222222-2222-4222-8222-222222222222";
const process = (id: string, type: string) => ({
  id, type, status: "IN_PROGRESS", target: { id: PERSON, name: "Ann Doe" }, manager: { id: "m", name: null }, mentor: null,
  templateName: "Engineers", anchorDate: "2027-01-04", taskCount: 3, openTaskCount: 2, overdueTaskCount: 1, closedAt: null,
});
const read = async (name: string, args = {}) => (await runOperation("panel", name, args)) as Record<string, never>;

beforeEach(() => jest.clearAllMocks());

it("get_onboarding_status lists the running ones, and one person's with its open tasks", async () => {
  listProcesses.mockResolvedValue([process("p1", "ONBOARDING"), process("p2", "OFFBOARDING")]);
  getProcess.mockResolvedValue({
    tasks: [
      { title: "Laptop", status: "OPEN", assignee: { id: "a", name: "Bob", left: true }, dueDate: "2027-01-02", waitingFor: [] },
      { title: "Hand over", status: "WAITING", assignee: null, dueDate: null, waitingFor: [{ id: "x", name: "Laptop" }] },
      { title: "Contract", status: "DONE", assignee: null, dueDate: null, waitingFor: [] },
    ],
  });

  const all = await read("get_onboarding_status", { type: "OFFBOARDING" });
  expect(all.items).toEqual([expect.objectContaining({ processId: "p2", lastWorkingDay: "2027-01-04", overdue: 1 })]);
  expect(getProcess).not.toHaveBeenCalled();

  const one = await read("get_onboarding_status", { personId: PERSON, type: "ONBOARDING" });
  expect(listProcesses).toHaveBeenLastCalledWith({ finished: false, userId: PERSON });
  expect(one.items[0]).toMatchObject({
    startDate: "2027-01-04",
    onboardingManager: "notVisibleToYou",
    openTasks: { total: 2, items: [{ title: "Laptop", assignee: "Bob", assigneeLeft: true }, { title: "Hand over", waitsFor: ["Laptop"] }] },
  });
});

it("search_hub and read_hub_page give a page's words and its link", async () => {
  search.mockResolvedValue({ pages: [{ id: PAGE, title: "Remote work", context: "Policies" }], posts: [{ id: "n1", title: "New office", context: null }], more: true });
  expect(await read("search_hub", { query: "remote" })).toMatchObject({ truncated: true });
  expect(await read("search_hub", { query: "remote" })).not.toHaveProperty("total");
  expect((await read("search_hub", { query: "remote" })).items).toEqual([
    { kind: "PAGE", id: PAGE, title: "Remote work", section: "Policies", link: `/hub/handbook/${PAGE}` },
    { kind: "POST", id: "n1", title: "New office", link: "/hub/news/n1" },
  ]);

  const text = (value: string) => ({ type: "text", text: value });
  const paragraph = (value: string) => ({ type: "paragraph", content: [text(value)] });
  const item = (...content: object[]) => ({ type: "listItem", content });
  page.mockResolvedValue({
    title: "Remote work", sectionName: "Policies", updatedAt: null, owner: null, request: { dueOn: "2027-01-10", overdue: false }, agreement: null,
    body: JSON.stringify({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 2 }, content: [text("Days")] },
        { type: "paragraph", content: [text("Up to "), { ...text("three"), marks: [{ type: "bold" }] }, text(" days.")] },
        { type: "orderedList", content: [item(paragraph("Ask"), { type: "bulletList", content: [item(paragraph("your manager"))] }), item(paragraph("Tell"))] },
        { type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", content: [paragraph("Mon")] }, { type: "tableCell", content: [paragraph("Office")] }] }] },
      ],
    }),
  });
  expect(await read("read_hub_page", { id: PAGE, kind: "PAGE" })).toMatchObject({
    toAgree: { dueOn: "2027-01-10", overdue: false },
    text: "## Days\nUp to three days.\n1. Ask\n  - your manager\n2. Tell\nMon | Office",
  });
});

it("list_documents_out_for_signature says who has still to sign, and no email", async () => {
  const signer = (name: string, order: number, status: string) => ({ name, order, status, email: `${name}@x.test`, isGuest: false, pendingSince: null, signedAt: null });
  const row = (title: string, expiresAt: string) => ({
    personName: "Ann Doe",
    envelope: { title, status: "SENT", sentAt: "2026-12-01", expiresAt, subjectUserId: PERSON, signers: [signer("Bob", 2, "WAITING"), signer("Ann", 1, "PENDING")] },
  });
  sectionSignings.mockResolvedValue([row("Later", "2027-02-01"), row("Sooner", "2027-01-01")]);
  const out = await read("list_documents_out_for_signature", { personId: PERSON });
  expect(sectionSignings).toHaveBeenCalledWith({ personIds: [PERSON] });
  expect((out.items as { title: string }[]).map((i) => i.title)).toEqual(["Sooner", "Later"]);
  expect((out.items[0] as { signers: { name: string }[] }).signers.map((s) => s.name)).toEqual(["Ann", "Bob"]);
  expect(JSON.stringify(out)).not.toContain("@x.test");
});

it("list_waiting_on_me counts what the inbox counts, kind by kind", async () => {
  waitingOnMe.mockResolvedValue({
    count: 4,
    requests: [{ id: "r1", userId: PERSON, policyId: "p", status: "PENDING", startDate: "2027-01-04", endDate: "2027-01-05", requestedAmount: 2 }],
    tasks: [{ id: "t1", title: "Laptop", subject: { id: PERSON, name: "Ann Doe" }, dueDate: null }],
    agreements: [{ pageId: PAGE, title: "Remote work", dueOn: null, overdue: false }],
    envelopes: [{ id: "e1", title: "NDA", sentByName: "Bob", expiresAt: "2027-01-01" }],
    hours: null,
  });
  expect(await read("list_waiting_on_me")).toMatchObject({
    total: 4,
    timeOffRequests: { total: 1, items: [{ personName: "Ann Doe", policyName: "Annual leave" }] },
    tasks: { items: [{ title: "Laptop", about: "Ann Doe" }] },
    documentsToSign: { items: [{ title: "NDA", link: "/documents/sign/e1" }] },
    pagesToAgree: { items: [{ link: `/hub/handbook/${PAGE}` }] },
    daysWithNoHours: [],
    profileFieldsToFillIn: 0,
  });
});
