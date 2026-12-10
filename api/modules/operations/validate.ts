import type { InputSchema, PropertySchema } from "./operation";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Checks arguments against an operation's schema: strict — an unknown key, a wrong type or a missing required one is
 * refused before any service is called. Answers the first problem, or null.
 */
export const validateArgs = (schema: InputSchema, args: unknown): string | null => {
  if (args === undefined || args === null) args = {};
  if (typeof args !== "object" || Array.isArray(args)) return "The arguments must be an object";
  const problem = checkObject(schema, args as Record<string, unknown>);
  return problem && `${problem.key === null ? "" : `Argument "${problem.key}": `}${problem.message}`;
};

type Problem = { key: string | null; message: string };

/** `key` null: the problem is the object's own — an unknown or a missing key — and names the key itself. */
const checkObject = (
  schema: { properties: Record<string, PropertySchema>; required?: readonly string[] },
  record: Record<string, unknown>,
): Problem | null => {
  for (const key of Object.keys(record)) {
    if (!(key in schema.properties)) return { key: null, message: `Unknown argument "${key}"` };
  }
  for (const key of schema.required ?? []) {
    if (record[key] === undefined || record[key] === null) return { key: null, message: `Missing argument "${key}"` };
  }
  for (const [key, value] of Object.entries(record)) {
    if (value === undefined || value === null) continue;
    const message = check(schema.properties[key], value);
    if (message) return { key, message };
  }
  return null;
};

const check = (p: PropertySchema, value: unknown): string | null => {
  switch (p.type) {
    case "string": {
      if (typeof value !== "string") return "must be a string";
      if (p.maxLength !== undefined && value.length > p.maxLength) return `at most ${p.maxLength} characters`;
      if (p.format === "uuid" && !UUID.test(value)) return "must be an id";
      if (p.format === "date" && !DATE.test(value)) return "must be a date, YYYY-MM-DD";
      if (p.enum && !p.enum.includes(value)) return `must be one of ${p.enum.join(", ")}`;
      return null;
    }
    case "integer":
      if (typeof value !== "number" || !Number.isInteger(value)) return "must be a whole number";
      if (p.minimum !== undefined && value < p.minimum) return `at least ${p.minimum}`;
      if (p.maximum !== undefined && value > p.maximum) return `at most ${p.maximum}`;
      return null;
    case "boolean":
      return typeof value === "boolean" ? null : "must be true or false";
    case "array": {
      if (!Array.isArray(value)) return "must be a list";
      if (p.maxItems !== undefined && value.length > p.maxItems) return `at most ${p.maxItems} items`;
      for (const item of value) {
        const problem = check(p.items, item);
        if (problem) return problem;
      }
      return null;
    }
    case "object": {
      if (typeof value !== "object" || value === null || Array.isArray(value)) return "must be an object";
      const problem = checkObject(p, value as Record<string, unknown>);
      return problem && (problem.key === null ? problem.message : `"${problem.key}" ${problem.message}`);
    }
  }
};
