/**
 * @jest-environment node
 */
const sectionTrash = jest.fn();
const removed = jest.fn();
jest.mock("@/api/modules/signing/services", () => ({ hrisApiSigningService: { sectionTrash: (q: unknown) => sectionTrash(q) } }));
jest.mock("@/api/modules/hub/services", () => ({ hrisApiHubService: { removed: () => removed() } }));

import { ForbiddenError } from "@/components/clients/exceptions";
import { isOperationError, runOperation } from "../registry";

const page = { id: "p1", type: "PAGE", title: "Working from home", removedAt: "2026-12-20T10:00:00Z", removedByName: "Thao Hoang", daysLeft: 19 };
const file = { document: { name: "Contract.pdf", deletedAt: "2026-12-22T10:00:00Z" }, personId: null, personName: null, folderName: "Contracts", daysLeft: 21 };

beforeEach(() => {
  sectionTrash.mockResolvedValue({ rows: [file], total: 1, retentionDays: 30 });
  removed.mockResolvedValue({ archived: [], trash: [page, { ...page, title: "Parking" }] });
});

it("finds a deleted page by its name, with its days left and where its trash is", async () => {
  sectionTrash.mockResolvedValue({ rows: [], total: 1, retentionDays: 30 });
  expect(await runOperation("panel", "list_trash", { query: "working FROM" })).toMatchObject({
    documents: { items: [], link: "/documents?view=trash" },
    hub: { items: [{ name: "Working from home", daysLeft: 19 }], total: 1, link: "/hub/handbook?view=trash" },
  });
  expect(sectionTrash).toHaveBeenCalledWith({ q: "working FROM" });
});

it("says a deleted profile's file cannot be restored", async () => {
  expect(await runOperation("panel", "list_trash", {})).toMatchObject({
    documents: { keptDays: 30, items: [{ name: "Contract.pdf", canRestore: false, wasIn: "Contracts" }] },
  });
});

it("shows one trash to who may not open the other, and fails when neither answered", async () => {
  sectionTrash.mockRejectedValue(new ForbiddenError());
  expect(await runOperation("panel", "list_trash", {})).toMatchObject({ documents: "notVisibleToYou", hub: { total: 2 } });
  removed.mockRejectedValue(new ForbiddenError());
  expect(await runOperation("panel", "list_trash", {})).toEqual({ documents: "notVisibleToYou", hub: "notVisibleToYou" });
  removed.mockRejectedValue(new Error("down"));
  await expect(runOperation("panel", "list_trash", {}).then((r) => { if (isOperationError(r)) throw new Error("failed"); })).rejects.toThrow();
});
