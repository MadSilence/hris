import { AttributeType } from "@/models/attribute";

/** Read in order: the first that fits wins, so "phone number" is a phone and "end date" a date. */
const HINTS: [RegExp, AttributeType][] = [
  [/\be-?mail\b/, AttributeType.EMAIL],
  [/\b(phone|mobile|telephone|whatsapp)\b/, AttributeType.PHONE],
  [/\b(document|file|attachment|scan)\b/, AttributeType.DOCUMENT],
  [/\baddress\b/, AttributeType.ADDRESS],
  [/\b(linkedin|github|website|url|link|portfolio|profile page)\b/, AttributeType.URL],
  [/\btime ?zone\b/, AttributeType.TIMEZONE],
  [/\b(budget|allowance|salary|bonus|amount|cost|price|fee)\b/, AttributeType.MONEY],
  [/\bcurrency\b/, AttributeType.CURRENCY],
  [/\b(date|birthday|expiry|expires|deadline|returned|start|end|until)\b|\bon$|\b(handed over)\b/, AttributeType.DATE],
  [/\b(country|nationality|citizenship)\b/, AttributeType.COUNTRY],
  [/\b(languages|skills|hobbies|allergies|tools|access)\b/, AttributeType.MULTI_SELECT],
  [/\blanguage\b/, AttributeType.LANGUAGE],
  [/\b(size|type|level|category|plan|class)\b/, AttributeType.SELECT],
  [/\b(mentor|buddy|doctor|supervisor|assistant|contact person)\b/, AttributeType.PERSON],
  [/\b(notes?|comments?|description|about)\b/, AttributeType.LONG_TEXT],
  [/\b(count|quantity|hours|days|years|age|number of)\b/, AttributeType.NUMBER],
  [/^(has|is|needs|owns)\b|\b(licen[cs]e|signed)\b/, AttributeType.CHECKBOX],
];

/** The kind of field a name asks for; a name that says nothing is text. */
export const guessType = (name: string): AttributeType => {
  const words = name.trim().toLowerCase();
  return HINTS.find(([pattern]) => pattern.test(words))?.[1] ?? AttributeType.TEXT;
};
