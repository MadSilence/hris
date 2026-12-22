import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { hrisApiDepartmentsClient } from "@/api/modules/departments/clients";
import { hrisApiTeamsClient } from "@/api/modules/teams/clients";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({ hrisApiClient: { post: jest.fn() } }));
const post = jest.mocked(hrisApiClient.post);

describe.each([
  ["departments", hrisApiDepartmentsClient],
  ["teams", hrisApiTeamsClient],
])("restoring one of %s", (path, client) => {
  beforeEach(() => post.mockReset().mockResolvedValue({ id: "u1", version: 1 }));

  it("sends the choice of place even when no unit below comes back", async () => {
    await client.activate("u1", { placement: "RESTORE_PARENTS" });
    expect(post).toHaveBeenLastCalledWith(`/${path}/u1/unarchive`, { restoreUnitIds: [], placement: "RESTORE_PARENTS" });

    await client.activate("u1", { restoreUnitIds: ["u2"], placement: "MOVE", parentId: null });
    expect(post).toHaveBeenLastCalledWith(`/${path}/u1/unarchive`, { restoreUnitIds: ["u2"], placement: "MOVE", parentId: null });
  });

  it("sends no body when nothing was chosen", async () => {
    await client.activate("u1", {});
    expect(post).toHaveBeenLastCalledWith(`/${path}/u1/unarchive`, undefined);
  });
});
