import { changedFields, putListOver, putOver } from "./changedFields";

type Place = { name: string; city: string; lead?: { id: string; name?: string } | null };
const from: Place = { name: "Berlin", city: "Berlin", lead: { id: "mia" } };

describe("changedFields", () => {
  it("counts a field once, and a person by who they are", () => {
    expect(changedFields(from, { name: "HQ", city: "Berlin", lead: { id: "mia", name: "Mia" } })).toEqual(["name"]);
    expect(changedFields(from, { name: "HQ", city: "Berlin" })).toEqual(["name", "lead"]);
  });
});

describe("putOver", () => {
  it("keeps what was typed and takes the rest from what was saved meanwhile", () => {
    const theirs: Place = { name: "Berlin office", city: "Potsdam", lead: { id: "leo" } };
    expect(putOver(theirs, from, { ...from, name: "HQ" })).toEqual({ name: "HQ", city: "Potsdam", lead: { id: "leo" } });
    expect(putOver(theirs, from, { ...from, lead: null })).toEqual({ name: "Berlin office", city: "Potsdam", lead: null });
  });
});

describe("putListOver", () => {
  type Line = { id: string; text: string };
  const line = (id: string, text = id): Line => ({ id, text });
  const over = (theirs: Line[], mine: Line[]) =>
    putListOver(theirs, [line("a"), line("b"), line("c")], mine, (one) => one.id).map((one) => `${one.id}:${one.text}`);

  it("keeps what each of the two did", () => {
    // They renamed b, dropped c and added d; a was renamed here and e added.
    expect(over([line("a"), line("b", "B"), line("d")], [line("a", "A"), line("b"), line("c"), line("e")]))
      .toEqual(["a:A", "b:B", "d:d", "e:e"]);
  });

  it("does not bring back what was dropped here, and keeps the order given here", () => {
    expect(over([line("a"), line("b"), line("c")], [line("c"), line("a")])).toEqual(["c:c", "a:a"]);
  });
});
