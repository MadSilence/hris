import { AttributeType } from "@/models/attribute";
import type { ProfileFields } from "@/models/attribute/profileFields";
import { partialMock } from "@/test/types";
import type { Attribute, AttributeGroup } from "@/models/attribute";
import {
  addFields,
  addSection,
  changeCount,
  changeField,
  draftOf,
  duplicateField,
  fieldsGoneWith,
  freeName,
  moveField,
  newField,
  newOption,
  problemsOf,
  removeField,
  removeSection,
  requestOf,
  sectionDropId,
  type Draft,
} from "./draft";
import { guessType } from "./guessType";

const attribute = (id: string, sortOrder: number, more: Partial<Attribute> = {}) =>
  partialMock<Attribute>({ id, name: id, type: AttributeType.TEXT, sortOrder, isSystem: false, isUnique: false, decScale: null, block: 0, ...more });
const system = (fieldId: string, sortOrder: number, block = 0) =>
  ({ fieldId, sortOrder, block, hidden: false, required: false, canHide: true, canRequire: true });
const page: ProfileFields = {
  version: 4,
  sections: [
    partialMock<AttributeGroup>({
      id: "work", name: "Employment", systemKey: "EMPLOYMENT", sortOrder: 1, sensitive: false,
      systemFields: [system("sys:email", 1), system("sys:job", 3, 1)],
      attributes: [attribute("badge", 2), attribute("desk", 4, { block: 1 })],
    }),
    partialMock<AttributeGroup>({
      id: "gear", name: "Equipment", systemKey: null, sortOrder: 2, sensitive: false,
      attributes: [attribute("laptop", 1), attribute("car", 2)],
    }),
    partialMock<AttributeGroup>({ id: "public", name: "Public profile", systemKey: "PUBLIC_PROFILE", sortOrder: 3, attributes: [attribute("about", 1, { isSystem: true })] }),
  ],
};
const stored = draftOf(page);
const keys = (draft: Draft) => draft.sections.map((section) => section.fields.map((field) => field.key));

describe("the page's draft", () => {
  it("reads built-in and own fields in one order and sends them back as they were", () => {
    expect(keys(stored)[0]).toEqual(["sys:email", "attr:badge", "sys:job", "attr:desk"]);
    const request = requestOf(stored, stored);
    expect(request).toMatchObject({ version: 4, deletedSections: [], deletedFields: [] });
    expect(request.sections[0].fields.map((field) => [field.id, field.block])).toEqual(
      [["sys:email", 0], ["attr:badge", 0], ["sys:job", 1], ["attr:desk", 1]]);
    expect(changeCount(draftOf(page), stored)).toBe(0);
  });

  it("moves a field, which takes the block of the place it lands in", () => {
    const down = moveField(stored, "attr:badge", "sys:job");
    expect(keys(down)[0]).toEqual(["sys:email", "sys:job", "attr:badge", "attr:desk"]);
    expect(down.sections[0].fields[2].block).toBe(1);
    expect(changeCount(down, stored)).toBe(1);
    const across = moveField(stored, "sys:job", "attr:car");
    expect(keys(across)[1]).toEqual(["attr:laptop", "sys:job", "attr:car"]);
    expect(changeCount(across, stored)).toBe(1);
    expect(keys(moveField(stored, "attr:badge", sectionDropId("gear")))[1]).toEqual(["attr:laptop", "attr:car", "attr:badge"]);
  });

  it("counts a field dragged past several others once", () => {
    const one = moveField(changeField(stored, "attr:desk", { block: 0 }), "attr:desk", "sys:email");
    expect(changeCount(one, stored)).toBe(1);
  });

  it("neither gives nor takes a field of a section the product lays out", () => {
    expect(moveField(stored, "attr:badge", "attr:about")).toBe(stored);
    expect(moveField(stored, "attr:about", "attr:badge")).toBe(stored);
  });

  it("names what was deleted, a section's own fields going with it", () => {
    expect(requestOf(removeField(stored, "attr:badge"), stored)).toMatchObject({ deletedFields: ["badge"], deletedSections: [] });
    const gone = removeSection(stored, stored, "gear");
    expect(requestOf(gone, stored)).toMatchObject({ deletedFields: [], deletedSections: ["gear"] });
    expect(changeCount(gone, stored)).toBe(1);
  });

  it("sends a field that came from another section back when the section goes", () => {
    const moved = moveField(moveField(stored, "sys:job", "attr:car"), "attr:badge", "attr:car");
    expect(fieldsGoneWith(moved, stored, "gear")).toBe(2);
    const gone = removeSection(moved, stored, "gear");
    expect(keys(gone)[0].sort()).toEqual(["attr:badge", "attr:desk", "sys:email", "sys:job"]);
  });

  it("copies a field with its options under ids of their own", () => {
    const draft = addFields(stored, "gear", [newField("Size", AttributeType.SELECT, { options: [newOption("S", "teal")] })]);
    const size = draft.sections[1].fields[2];
    const copied = duplicateField(draft, size.key, "Size copy");
    const copy = copied.draft.sections[1].fields[3];
    expect(copy).toMatchObject({ key: copied.key, id: null, name: "Size copy", options: [{ id: null, value: "S", color: "teal" }] });
    expect(copy.options[0].key).not.toBe(size.options[0].key);
  });

  it("gives a new field of a group a key of its own", () => {
    const draft = addFields(stored, "gear", [newField("Children", AttributeType.OBJECT, {
      subFields: [
        { key: "a", storedAs: "name", name: "Name", type: AttributeType.TEXT, required: true, builtIn: false, options: [] },
        { key: "b", storedAs: "", name: "Name!", type: AttributeType.DATE, required: false, builtIn: false, options: [] },
      ],
    })]);
    expect(JSON.parse(requestOf(draft, stored).sections[1].fields[2].objectFields!)).toEqual([
      { key: "name", label: "Name", type: "TEXT", sortOrder: 0, required: true },
      { key: "name_2", label: "Name!", type: "DATE", sortOrder: 1 },
    ]);
  });

  it("never hands a removed part's key to a new one, whose people still hold the old values", () => {
    const part = (storedAs: string, name: string) =>
      ({ key: name, storedAs, name, type: AttributeType.TEXT, required: false, builtIn: false, options: [] });
    const saved = addFields(stored, "gear", [newField("Children", AttributeType.OBJECT, { key: "kids", subFields: [part("name", "Name")] })]);
    const next = changeField(saved, "kids", { subFields: [part("", "Name")] });
    expect(JSON.parse(requestOf(next, saved).sections[1].fields[2].objectFields!)[0].key).toBe("name_2");
  });

  it("says what has to be put right", () => {
    let draft = addSection(stored, { key: "s", name: "equipment " });
    draft = addFields(draft, "s", [
      newField("LAPTOP", AttributeType.TEXT, { key: "taken" }),
      newField(" ", AttributeType.TEXT, { key: "unnamed" }),
      newField("Size", AttributeType.SELECT, { key: "empty" }),
      newField("Colour", AttributeType.SELECT, { key: "twice", options: [newOption("Red"), newOption("red")] }),
      newField("Children", AttributeType.OBJECT, { key: "group" }),
    ]);
    expect([...problemsOf(draft)]).toEqual([
      ["s", "nameTaken"], ["taken", "nameTaken"], ["unnamed", "nameRequired"],
      ["empty", "optionsRequired"], ["twice", "optionTaken"], ["group", "subFieldRequired"],
    ]);
    expect(problemsOf(stored).size).toBe(0);
  });

  it("offers a free name", () => {
    expect(freeName(["Laptop"], "Phone", () => "")).toBe("Phone");
    expect(freeName(["Laptop", "laptop 1"], "Laptop", (n) => `Laptop ${n}`)).toBe("Laptop 2");
  });
});

describe("guessType", () => {
  it.each([
    ["Desk number", "TEXT"], ["Probation end", "DATE"], ["Laptop returned", "DATE"], ["Work phone", "PHONE"],
    ["Backup email", "EMAIL"], ["Delivery address", "ADDRESS"], ["Home office budget", "MONEY"], ["Shoe size", "SELECT"],
    ["Portfolio", "URL"], ["Weekend", "TEXT"], ["", "TEXT"],
  ])("reads %s as %s", (name, type) => expect(guessType(name)).toBe(type));
});
