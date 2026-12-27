/** @jest-environment node */
import { NextRequest } from "next/server";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { hrisPlacementService } from "@/api/modules/placement/services";
import { unitExportRoute } from "@/api/modules/placement/routes";
import type { CompanyUnitKind } from "@/models/placement";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({ hrisApiClient: { post: jest.fn(), fetch: jest.fn() } }));
jest.mock("@/api/utils/apiRequestWrapper", () => ({ apiRequestWrapper: (handler: unknown) => handler }));
jest.mock("@/api/utils/exportResponse", () => ({ formatOf: () => "csv", streamBinary: (response: unknown) => response }));
const post = jest.mocked(hrisApiClient.post);
const fetched = jest.mocked(hrisApiClient.fetch);

const kinds: CompanyUnitKind[] = ["departments", "teams", "offices", "legal-entities"];

describe.each(kinds)("one of the %s", (kind) => {
  beforeEach(() => post.mockReset().mockResolvedValue({ id: "u1", version: 1 }));

  it("is archived, restored alone and deleted at its own address", async () => {
    await hrisPlacementService.archive(kind, "u1");
    expect(post).toHaveBeenLastCalledWith(`/${kind}/u1/archive`);
    await hrisPlacementService.restore(kind, { id: "u1", restoreUnitIds: [] });
    expect(post).toHaveBeenLastCalledWith(`/${kind}/u1/unarchive`, undefined);
    await hrisPlacementService.remove(kind, "u1");
    expect(post).toHaveBeenLastCalledWith(`/${kind}/u1/delete`);
  });

  it("sends the choice of place even when no unit below comes back", async () => {
    await hrisPlacementService.restore(kind, { id: "u1", placement: { placement: "RESTORE_PARENTS" } });
    expect(post).toHaveBeenLastCalledWith(`/${kind}/u1/unarchive`, { restoreUnitIds: [], placement: "RESTORE_PARENTS" });

    await hrisPlacementService.restore(kind, { id: "u1", restoreUnitIds: ["u2"], placement: { placement: "MOVE", parentId: null } });
    expect(post).toHaveBeenLastCalledWith(`/${kind}/u1/unarchive`, { restoreUnitIds: ["u2"], placement: "MOVE", parentId: null });
  });
});

it.each([
  ["departments", "format=csv&includeSubNodes=true&includePeople=false"],
  ["teams", "format=csv&includePeople=false"],
  ["offices", "format=csv"],
  ["legal-entities", "format=csv"],
] as [CompanyUnitKind, string][])("the file of one of the %s says only what the kind can hold", async (kind, query) => {
  fetched.mockResolvedValue({} as Response);
  await unitExportRoute(kind)(new NextRequest("http://x/api?includeSubNodes=true&other=1"), { params: Promise.resolve({ id: "u1" }) });
  expect(fetched).toHaveBeenLastCalledWith(`/${kind}/u1/export?${query}`);
});
