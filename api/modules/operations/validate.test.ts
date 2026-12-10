import type { InputSchema } from "./operation";
import { validateArgs } from "./validate";

describe("validateArgs on nested objects", () => {
  const schema: InputSchema = {
    type: "object",
    properties: {
      measures: {
        type: "array",
        maxItems: 2,
        items: {
          type: "object",
          properties: {
            id: { type: "string", maxLength: 10 },
            field: { type: "string", format: "uuid" },
          },
          required: ["id"],
          additionalProperties: false,
        },
      },
      measure: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"],
        additionalProperties: false,
      },
    },
    additionalProperties: false,
  };

  it.each([
    [{ measures: [{ id: "headcount" }] }, null],
    [{ measure: { id: "headcount" } }, null],
    [{ measure: "headcount" }, 'Argument "measure": must be an object'],
    [{ measure: ["headcount"] }, 'Argument "measure": must be an object'],
    [{ measure: {} }, 'Argument "measure": Missing argument "id"'],
    [{ measure: { id: "a", formula: "1/0" } }, 'Argument "measure": Unknown argument "formula"'],
    [{ measures: [{ id: "a" }, { id: "b" }, { id: "c" }] }, 'Argument "measures": at most 2 items'],
    [{ measures: [{ id: "far too long an id" }] }, 'Argument "measures": "id" at most 10 characters'],
    [{ measures: [{ id: "avg", field: "not-an-id" }] }, 'Argument "measures": "field" must be an id'],
  ])("%j → %s", (args, expected) => {
    expect(validateArgs(schema, args)).toBe(expected);
  });
});
