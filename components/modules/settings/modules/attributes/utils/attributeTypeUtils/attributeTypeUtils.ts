import { AttributeType } from "@/models/attribute";

/** The catalogue key of a type's name in the `settings` namespace: `t(attributeTypeLabelKey(type))`. */
const ATTRIBUTE_TYPE_LABEL_KEYS = {
  [AttributeType.TEXT]: "attributes.types.text",
  [AttributeType.LONG_TEXT]: "attributes.types.longText",
  [AttributeType.SELECT]: "attributes.types.select",
  [AttributeType.PERSON]: "attributes.types.person",
  [AttributeType.CHECKBOX]: "attributes.types.checkbox",
  [AttributeType.NUMBER]: "attributes.types.number",
  [AttributeType.MULTI_SELECT]: "attributes.types.multiSelect",
  [AttributeType.DATE]: "attributes.types.date",
  [AttributeType.EMAIL]: "attributes.types.email",
  [AttributeType.URL]: "attributes.types.url",
  [AttributeType.PHONE]: "attributes.types.phone",
  [AttributeType.COUNTRY]: "attributes.types.country",
  [AttributeType.LANGUAGE]: "attributes.types.language",
  [AttributeType.TIMEZONE]: "attributes.types.timezone",
  [AttributeType.CURRENCY]: "attributes.types.currency",
  [AttributeType.OBJECT]: "attributes.types.object",
  [AttributeType.ADDRESS]: "attributes.types.address",
  [AttributeType.MONEY]: "attributes.types.money",
  [AttributeType.DOCUMENT]: "attributes.types.document",
  [AttributeType.REFERENCE]: "attributes.types.reference",
} as const satisfies Record<AttributeType, string>;

export const attributeTypeLabelKey = (attributeType: AttributeType) => ATTRIBUTE_TYPE_LABEL_KEYS[attributeType];
