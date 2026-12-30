import * as yup from "yup";
import type { useTranslations } from "next-intl";

/**
 * The one rule for a new password on every screen: 12 characters to 72 bytes, no composition rule. The backend's
 * `PasswordPolicy` also refuses a common or breached password and one made of the person's email or the company's
 * name; that answer arrives as AUTH00021 on the field.
 */
export const PASSWORD_MIN_LENGTH = 12;
/** What the password hash reads. Bytes, not characters: a letter outside ASCII takes two to four of them. */
const PASSWORD_MAX_BYTES = 72;

export type AuthTranslator = ReturnType<typeof useTranslations<"auth">>;

const isTooLong = (password: string) => new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES;

/** Typed but not long enough yet. Where the live rule stands under the field, its cross says it and no error repeats it. */
export const isPasswordTooShort = (password: string) => password !== "" && password.length < PASSWORD_MIN_LENGTH;

/** What is wrong with a new password as typed, in words; null when it may be sent. */
export const newPasswordError = (t: AuthTranslator, password: string): string | null => {
  if (!password) return t("fields.newPasswordRequired");
  if (password.length < PASSWORD_MIN_LENGTH) return t("fields.passwordTooShort");
  return isTooLong(password) ? t("fields.passwordTooLong") : null;
};

export const newPasswordSchema = (t: AuthTranslator) =>
  yup
    .string()
    .required(t("fields.newPasswordRequired"))
    .min(PASSWORD_MIN_LENGTH, t("fields.passwordTooShort"))
    .test("password-bytes", t("fields.passwordTooLong"), (value) => !isTooLong(value ?? ""));
