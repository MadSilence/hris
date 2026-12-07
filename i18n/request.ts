import { getRequestConfig } from "next-intl/server";

import { messagesFor } from "./messages";
import { resolveLocale } from "./resolveLocale";

/**
 * `next-intl`'s per-request configuration. No locale in the URL: it is the person's, from `resolveLocale`.
 *
 * `timeZone` is unused on purpose — every displayed date goes through `lib/date.ts`, never a message; it is set only
 * so `next-intl` does not warn about an environment fallback.
 */
export default getRequestConfig(async () => {
  const locale = await resolveLocale();
  return {
    locale,
    messages: messagesFor(locale),
    timeZone: "UTC",
  };
});
