import { AttributeType, type Attribute } from "@/models/attribute";
import { partialMock } from "@/test/types";
import { translatorFor } from "@/test/nextIntl";
import { isAttributeEmpty, valueToSave, writtenValueError } from "./PersonalInfoAttributesRow";

const t = translatorFor("organization") as unknown as Parameters<typeof writtenValueError>[0];
const attribute = (type: AttributeType, more: Partial<Attribute> = {}) => partialMock<Attribute>({ id: "a", name: "A", type, decScale: null, ...more });

it("leaves blank records and money without an amount out of what is saved", () => {
  const group = attribute(AttributeType.OBJECT);
  expect(valueToSave(group, [{ name: "Ann" }, { name: " " }, {}])).toEqual([{ name: "Ann" }]);
  const money = attribute(AttributeType.MONEY);
  expect(valueToSave(money, [{ currency: "EUR" }])).toEqual([]);
  expect(isAttributeEmpty(money, [{ currency: "EUR" }])).toBe(true);
  expect(isAttributeEmpty(money, [{ currency: "EUR", amount: 0 }])).toBe(false);
});

it("refuses more decimals than the field keeps", () => {
  expect(writtenValueError(t, attribute(AttributeType.NUMBER), "1.5")).not.toBeNull();
  expect(writtenValueError(t, attribute(AttributeType.NUMBER, { decScale: 2 }), "1.555")).not.toBeNull();
  expect(writtenValueError(t, attribute(AttributeType.NUMBER, { decScale: 2 }), "1.55")).toBeNull();
});

it("names the part of a record that is missing", () => {
  const group = attribute(AttributeType.OBJECT, {
    objectFields: JSON.stringify([
      { key: "name", label: "Name", type: "TEXT", sortOrder: 0, required: true },
      { key: "age", label: "Age", type: "NUMBER", sortOrder: 1 },
    ]),
  });
  expect(writtenValueError(t, group, [{ age: 4 }])).toContain("Name");
  expect(writtenValueError(t, group, [{ name: "Ann", age: "four" }])).toContain("Age");
  expect(writtenValueError(t, group, [{ name: "Ann", age: 4 }])).toBeNull();
  // Saved before the name was asked for: it may stay so, a new record beside it may not.
  expect(writtenValueError(t, group, [{ age: 5 }], [{ age: 4 }])).toBeNull();
  expect(writtenValueError(t, group, [{ age: 4 }, { age: 6 }], [{ age: 4 }])).toContain("Name");
});
