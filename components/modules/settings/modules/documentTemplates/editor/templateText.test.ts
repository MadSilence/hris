import type { TemplateSigner } from "@/models/documentTemplates";
import { fitPage } from "./fitPage";
import { PAGE, paginate } from "./paginate";
import { slashChoices } from "./slashFields";
import { closeUp, moveSigner, placedSigners, signersInText, signWhen, startingDoc, suggestedSigner, usedFields } from "./templateText";

const signer = (key: string, order: number, more: Partial<TemplateSigner> = {}): TemplateSigner => ({ key, order, kind: "USER", userId: null, label: null, ...more });
const orders = (signers: TemplateSigner[]) => signers.map((s) => `${s.key}${s.order}`).join(" ");
const WORDS = { employee: "Employee", employer: "Employer" };

describe("signers and their places", () => {
  const doc = {
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "field", attrs: { key: "fullName" } }, { type: "field", attrs: { key: "today" } }, { type: "field", attrs: { key: "today" } }] },
      { type: "signature", attrs: { signer: "b" } },
      { type: "signature", attrs: { signer: "a" } },
    ],
  };

  it("reads who has a place and which fields are used", () => {
    expect(placedSigners(doc)).toEqual(["b", "a"]);
    expect(usedFields(doc)).toEqual(["fullName", "today"]);
  });

  it("drops a signer whose place is gone, closes the step up, and finds them again with their place", () => {
    const known = [signer("a", 1), signer("b", 2), signer("c", 3)];
    expect(orders(signersInText(known, ["a", "c"]))).toBe("a1 c2");
    expect(orders(signersInText(known, ["a", "b", "c"]))).toBe("a1 b2 c3");
  });

  it("offers the person, then their manager, then somebody to choose", () => {
    const first = suggestedSigner([], WORDS);
    const second = suggestedSigner([first], WORDS);
    const third = suggestedSigner([first, second], WORDS);
    expect([first.kind, second.kind, third.kind]).toEqual(["PERSON", "MANAGER", "USER"]);
    expect([first.label, second.label, third.label]).toEqual(["Employee", "Employer", null]);
    expect([first.order, second.order, third.order]).toEqual([1, 2, 3]);
  });

  it("puts a signer together with the one before them, and after them again", () => {
    const three = [signer("a", 1), signer("b", 2), signer("c", 3)];
    const together = signWhen(three, "b", "together");
    expect(orders(together)).toBe("a1 b1 c2");
    expect(orders(signWhen(together, "b", "after"))).toBe("a1 b2 c3");
    expect(signWhen(three, "a", "together")).toBe(three);
  });

  it("moves a signer to another step and leaves no empty one", () => {
    expect(orders(moveSigner([signer("a", 1), signer("b", 2)], "a", 3))).toBe("b1 a2");
    expect(orders(closeUp([signer("a", 4), signer("b", 9)]))).toBe("a1 b2");
  });

  it("opens an empty template with a place for the title and the text", () => {
    expect(startingDoc(null).content?.map((n) => n.type)).toEqual(["heading", "paragraph"]);
    expect(startingDoc(JSON.stringify(doc)).content).toHaveLength(3);
  });
});

describe("pages", () => {
  const room = PAGE.height - PAGE.padTop - PAGE.padBottom;
  const stride = PAGE.height + PAGE.gap;

  it("keeps a short text on one page", () => {
    expect(paginate([{ top: 0, bottom: 400 }], 52)).toEqual({ count: 1, spacers: [] });
  });

  it("starts a block that does not fit at the top of the next page", () => {
    const { count, spacers } = paginate([{ top: 0, bottom: room - 100 }, { top: room - 90, bottom: room + 10 }], 0);
    expect(count).toBe(2);
    expect(spacers).toEqual([{ index: 1, height: stride - (room - 90) }]);
  });

  it("starts a new page after a page break, which stands on the one before", () => {
    const { count, spacers } = paginate([{ top: 0, bottom: 20 }, { top: 20, bottom: 40, breaksAfter: true }, { top: 50, bottom: 80 }], 52);
    expect(count).toBe(2);
    expect(spacers).toEqual([{ index: 2, height: stride - 102 }]);
  });

  it("lets a block taller than a page run on and puts what follows it on a page of its own", () => {
    const tall = { top: 0, bottom: room * 2 };
    const { count, spacers } = paginate([tall, { top: tall.bottom + 10, bottom: tall.bottom + 60 }], 0);
    expect(count).toBeGreaterThanOrEqual(2);
    const at = tall.bottom + 10 + (spacers[0]?.height ?? 0);
    expect(at % stride).toBeLessThan(room);
  });
});

describe("how the page fits", () => {
  it("is drawn whole where there is room", () => expect(fitPage(1000, false)).toEqual({ side: 76, width: 794, scale: 1 }));
  it("is scaled as a whole when narrower, never under 0.84", () => {
    expect(fitPage(762, false).scale).toBeCloseTo(714 / 794);
    expect(fitPage(400, false).scale).toBe(0.84);
  });
  it("gives up its side margins first with the assistant open", () => {
    expect(fitPage(776, true)).toMatchObject({ scale: 1, side: 43 });
    expect(fitPage(700, true).side).toBe(24);
  });
});

describe("the list a slash opens", () => {
  const fields = [
    { key: "fullName", label: "Full name" },
    { key: "startDate", label: "Start date" },
    { key: "office", label: "Office" },
  ];
  const words = { signature: "Signature", fillIn: "To fill in" };
  it("offers a few fields and signing at first", () => {
    expect(slashChoices("", fields, words)).toEqual([{ type: "field", key: "startDate" }, { type: "field", key: "fullName" }, { type: "signature" }, { type: "fillIn" }]);
  });
  it("filters by what is typed, over every field", () => {
    expect(slashChoices("off", fields, words)).toEqual([{ type: "field", key: "office" }]);
    expect(slashChoices("sign", fields, words)).toEqual([{ type: "signature" }]);
  });
});
