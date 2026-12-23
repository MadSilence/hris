import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { hrisApiPlacementClient } from "./hrisApiPlacementClient";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({ hrisApiClient: { post: jest.fn() } }));
const post = jest.mocked(hrisApiClient.post);

describe("moving people out of a place", () => {
  beforeEach(() => post.mockReset().mockResolvedValue(undefined));

  it("names the place they go to", async () => {
    await hrisApiPlacementClient.movePeople({ kind: "job-family", id: "f1", targetId: "j2" });
    expect(post).toHaveBeenCalledWith("/job-families/f1/move-people", { targetId: "j2", leaveWithout: false });
  });

  it("says outright that they are left without one", async () => {
    await hrisApiPlacementClient.movePeople({ kind: "departments", id: "d1", targetId: null });
    expect(post).toHaveBeenCalledWith("/departments/d1/move-people", { targetId: null, leaveWithout: true });
  });
});
