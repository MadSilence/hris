import { useCallback } from "react";
import { useTranslations } from "next-intl";

/** A form is saved before it has a title, so its name may be empty: show it as "Untitled form", never as a blank. */
export function useFormTitle(): (name: string | null | undefined) => string {
  const t = useTranslations("forms");
  return useCallback((name) => name?.trim() || t("untitled"), [t]);
}
