/**
 * @jest-environment node
 */
const managePosts = jest.fn();
const pageTree = jest.fn();
jest.mock("@/api/modules/hub/services", () => ({
  hrisApiHubService: { managePosts: (...a: unknown[]) => managePosts(...a), pageTree: () => pageTree() },
}));

import { ForbiddenError } from "@/components/clients/exceptions";
import { runOperation } from "../registry";
import { hubDraftOf } from "./draftHub";

const blocks = [
  { type: "HEADING", text: " When " },
  { type: "PARAGRAPH", text: "  " },
  { type: "BULLETS", items: ["Monday", " ", "Friday"] },
  { type: "PARAGRAPH", text: "See you there" },
];
const S1 = "11111111-1111-4111-8111-111111111111";
const S2 = "22222222-2222-4222-8222-222222222222";
const page = (args = {}) => runOperation("panel", "draft_hub_page", { title: "Remote work", blocks, ...args });

beforeEach(() => {
  managePosts.mockResolvedValue([]);
  pageTree.mockResolvedValue({ sections: [{ id: S1, name: "Working here" }] });
});

describe("drafts for the hub", () => {
  it("tidies a post's blocks into words, and stores nothing", async () => {
    const out = await runOperation("panel", "draft_hub_post", { title: " Party ", blocks });
    expect(hubDraftOf(out)).toEqual({
      kind: "POST",
      title: "Party",
      blocks: [
        { type: "HEADING", items: ["When"] },
        { type: "BULLETS", items: ["Monday", "Friday"] },
        { type: "PARAGRAPH", items: ["See you there"] },
      ],
    });
  });

  it("refuses a text with no title or no words, and a stored document in place of blocks", async () => {
    for (const args of [{ title: " ", blocks }, { title: "Party", blocks: [{ type: "PARAGRAPH", text: " " }] }, { title: "Party", blocks: [{ type: "image" }] }]) {
      expect(await runOperation("panel", "draft_hub_post", args)).toMatchObject({ error: { code: "INVALID_ARGUMENTS" } });
    }
  });

  it("drafts nothing for somebody who may not post", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    managePosts.mockRejectedValue(new ForbiddenError("no", { status: 403, code: "E00403" }));
    expect(await runOperation("panel", "draft_hub_post", { title: "Party", blocks })).toMatchObject({ error: { code: "E00403" } });
  });

  it("puts a page in the only section, asks which of several, and says when there is none", async () => {
    expect(hubDraftOf(await page())).toMatchObject({ kind: "PAGE", sectionId: S1, sectionName: "Working here" });
    pageTree.mockResolvedValue({ sections: [{ id: S1, name: "Working here" }, { id: S2, name: "Benefits" }] });
    expect(await page()).toMatchObject({ error: { message: expect.stringContaining(`“Benefits” (${S2})`) } });
    expect(hubDraftOf(await page({ sectionId: S2 }))).toMatchObject({ sectionName: "Benefits" });
    pageTree.mockResolvedValue({ sections: [] });
    expect(await page()).toMatchObject({ error: { message: expect.stringContaining("no section yet") } });
  });
});
