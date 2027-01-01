import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({
  hrisApiClient: {
    patch: jest.fn(),
  },
}));

describe("HrisApiRolesService — the version the edit forms send back", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(hrisApiClient.patch).mockResolvedValue({ id: "r1" });
  });

  it("updateRoleName sends the renamed fields with the version", async () => {
    await hrisApiRolesService.updateRoleName("r1", { newName: "Team lead", description: "Leads", version: 2 });

    expect(jest.mocked(hrisApiClient.patch).mock.calls[0]).toStrictEqual([
      "/roles/r1",
      { name: "Team lead", description: "Leads", version: 2 },
    ]);
  });

  it("updateRoleName still leaves out what the form did not offer", async () => {
    await hrisApiRolesService.updateRoleName("r1", { newName: "Team lead" });

    expect(jest.mocked(hrisApiClient.patch).mock.calls[0]).toStrictEqual(["/roles/r1", { name: "Team lead" }]);
  });
});
