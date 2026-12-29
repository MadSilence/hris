const client = { createPage: jest.fn(), saveDraft: jest.fn(), deletePage: jest.fn() };
jest.mock("@/api/modules/hub/clients", () => ({
  hrisApiHubClient: new Proxy({}, { get: (_t, name: string) => (...a: unknown[]) => client[name as keyof typeof client](...a) }),
}));

import { HrisApiHubService } from "./hrisApiHubService";

describe("a page that starts with text", () => {
  const input = { sectionId: "s1", title: "Remote work", body: "{}" };
  beforeEach(() => {
    jest.clearAllMocks();
    client.createPage.mockResolvedValue({ id: "p1" });
    client.deletePage.mockResolvedValue(undefined);
  });

  it("is made and given its text, leaving everything else as a new page has it", async () => {
    client.saveDraft.mockResolvedValue({ version: 1 });
    expect(await new HrisApiHubService().createPageFrom(input)).toEqual({ id: "p1" });
    expect(client.saveDraft).toHaveBeenCalledWith("p1", {
      title: "Remote work", body: "{}", icon: null, color: null, mustRead: null, agreeBy: null, expectedVersion: null,
    });
    expect(client.deletePage).not.toHaveBeenCalled();
  });

  it("is not left empty when its text is refused", async () => {
    const refusal = new Error("HB00007");
    client.saveDraft.mockRejectedValue(refusal);
    await expect(new HrisApiHubService().createPageFrom(input)).rejects.toBe(refusal);
    expect(client.deletePage).toHaveBeenCalledWith("p1");
  });
});
