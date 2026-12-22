import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { hrisApiLeaverRetentionClient } from "./hrisApiLeaverRetentionClient";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({ hrisApiClient: { post: jest.fn() } }));

it("erases the picked leavers and answers how many went", async () => {
  jest.mocked(hrisApiClient.post).mockResolvedValue({ erased: 2, refused: [] });

  await expect(hrisApiLeaverRetentionClient.erase(["a", "b"])).resolves.toEqual({ erased: 2, refused: [] });
  expect(hrisApiClient.post).toHaveBeenCalledWith("/leaver-retention/due/erase", { userIds: ["a", "b"] });
});
