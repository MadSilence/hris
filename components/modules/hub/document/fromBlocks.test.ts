import { plainText, parseDoc } from "@/models/hub";
import { hubBodyOf } from "./fromBlocks";

describe("hubBodyOf", () => {
  const doc = parseDoc(hubBodyOf([
    { type: "HEADING", items: ["When"] },
    { type: "PARAGRAPH", items: ["<b>Bold</b> & plain"] },
    { type: "BULLETS", items: ["Monday", "Friday"] },
    { type: "NUMBERS", items: ["First"] },
  ]));

  it("writes the hub's own blocks, each with an id of its own", () => {
    expect(doc.content?.map((b) => b.type)).toEqual(["heading", "paragraph", "bulletList", "orderedList"]);
    expect(doc.content?.[0].attrs).toMatchObject({ level: 2 });
    expect(new Set(doc.content?.map((b) => b.attrs?.id)).size).toBe(4);
    expect(doc.content?.[2].content).toHaveLength(2);
  });

  it("keeps the words as words, markup and all", () => {
    expect(plainText(doc)).toBe("When\n<b>Bold</b> & plain\nMondayFriday\nFirst");
  });

  it("uses only what a post may hold", () => {
    const types = new Set<string>();
    const walk = (node: typeof doc) => { types.add(node.type); (node.content ?? []).forEach(walk); };
    walk(doc);
    const allowed = ["doc", "paragraph", "heading", "bulletList", "orderedList", "listItem", "text"];
    expect([...types].filter((type) => !allowed.includes(type))).toEqual([]);
  });
});
