import type { DocNode } from "@/components/modules/hub/document";
import { blockMarkup, plainText, readMarkup, wordsToWrite } from "./markup";

const read = (source: string) => readMarkup(source, { fields: new Set(["fullName", "field:Cost center"]), prefix: "x" });

describe("a template's text from the model", () => {
  it("makes blocks, fields, words to write and signers", () => {
    const { blocks, signers } = read(
      "# Agreement\n### 1. Parties\nWith {{field:fullName}} of {{field:Cost center}} in {{write:City of the court|Berlin}}.\n- one\n- two\n{{sign:PERSON|Contractor}}\n{{sign:MANAGER|Company}}",
    );
    expect(blocks.map((b) => b.type)).toEqual(["heading", "heading", "paragraph", "bulletList", "signature", "signature"]);
    expect(blocks[2].content?.map((n) => n.attrs?.key ?? n.attrs?.hint ?? n.text)).toEqual(["With ", "fullName", " of ", "field:Cost center", " in ", "City of the court", "."]);
    expect(blocks[3].content).toHaveLength(2);
    expect(signers.map((s) => [s.kind, s.order, s.label])).toEqual([["PERSON", 1, "Contractor"], ["MANAGER", 2, "Company"]]);
    expect(blocks[4].attrs?.signer).toBe(signers[0].key);
  });

  it("turns a field that does not exist into something to write", () => {
    expect(wordsToWrite(read("Pay {{field:yearlyBonus}}").blocks)).toEqual(["Yearly Bonus"]);
  });

  it("does not let the same person sign twice, and gives what is filled in to a signer", () => {
    const { blocks, signers } = read("Account {{fill:text|Bank account}}\n{{sign:PERSON|A}}\n{{sign:PERSON|B}}");
    expect(signers).toHaveLength(1);
    expect(blocks[0].content?.[1].attrs).toMatchObject({ name: "Bank account", signer: signers[0].key });
  });

  it("keeps the ids of what it has read while the rest arrives", () => {
    const early = read("# Agreement\nFirst line.").blocks;
    expect(read("# Agreement\nFirst line.\nSecond.").blocks.slice(0, 2)).toEqual(early);
  });

  it("gives a rewritten block back what is not text", () => {
    const signed: DocNode = { type: "fillIn", attrs: { id: "f1", name: "Account" } };
    const block: DocNode = { type: "paragraph", attrs: { id: "p" }, content: [{ type: "text", text: "a < b ", marks: [{ type: "bold" }] }, signed] };
    const kept: DocNode[] = [];
    const markup = blockMarkup(block, kept);
    expect(markup).toBe("<b>a &lt; b </b>{{keep:0}}");
    const [back] = readMarkup(String(markup), { fields: new Set(), prefix: "y", kept, signers: [] }).blocks;
    expect(back.content).toEqual(block.content);
    expect(plainText([back])).toBe("a < b");
  });

  it("does not offer a table for rewriting", () => {
    expect(blockMarkup({ type: "table", content: [] }, [])).toBeNull();
  });
});
