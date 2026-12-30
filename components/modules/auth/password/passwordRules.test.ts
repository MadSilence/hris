import { type AuthTranslator, newPasswordError, newPasswordSchema } from "./passwordRules";

const t = ((key: string) => key) as unknown as AuthTranslator;

describe("a new password", () => {
  it.each([
    ["", "fields.newPasswordRequired"],
    ["elevenchars", "fields.passwordTooShort"],
    ["twelve chars", null],
    // No capital, number or symbol is asked for.
    ["onlylowercase", null],
    ["x".repeat(73), "fields.passwordTooLong"],
    // Forty letters, eighty bytes: more than the hash reads.
    ["ж".repeat(40), "fields.passwordTooLong"],
    ["ж".repeat(36), null],
    ["x".repeat(72), null],
  ])("%s", async (password, error) => {
    expect(newPasswordError(t, password)).toBe(error);
    expect(await newPasswordSchema(t).isValid(password)).toBe(error === null);
  });
});
