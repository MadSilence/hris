import type { useTranslations } from "next-intl";
import { deviceOf } from "./deviceOf";

const SYSTEM: Record<string, string> = { iPhone: "iOS", iPad: "iOS", Mac: "macOS" };

/**
 * "Chrome on Windows" from a User-Agent string — enough for a person to recognise their own laptop in a list. Browser
 * and system names are brands; the words around them come from `t`.
 */
export const describeUserAgent = (
  ua: string | null | undefined,
  t: ReturnType<typeof useTranslations<"auth">>,
): string => {
  if (!ua) return t("sessions.userAgent.unknown");
  const { browser, device } = deviceOf(ua);
  const os = device && (SYSTEM[device] ?? device);
  const name = browser ?? t("sessions.userAgent.aBrowser");
  return os ? t("sessions.userAgent.browserOnOs", { browser: name, os }) : name;
};
