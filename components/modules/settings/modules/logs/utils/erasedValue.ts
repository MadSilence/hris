import { useTranslations } from "next-intl";

/** What the backend writes in place of a value removed with its person's data (`ErasedValue`). */
export const ERASED = "@erased";

/** A value as the row keeps it, a removed one in words. */
export function useKeptValue(): (value: string | null) => string | null {
  const t = useTranslations("settings.logs.detail");
  return (value) => (value === ERASED ? t("erasedValue") : value);
}
