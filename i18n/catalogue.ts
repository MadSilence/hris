import type { AppLocale } from "./locales";
import type { Messages } from "./messages";

let browserMessages: Messages | null = null;

/** The page's own catalogue, which the provider already holds. `LocaleBridge` hands it over during render. */
export const setBrowserCatalogue = (messages: Messages): void => {
  browserMessages = messages;
};

/**
 * The catalogue for plain functions that run on both sides: the full catalogues on the server, the page's own in
 * the browser. Importing `./messages` from client code would bundle every language into every page; the bundler
 * drops this `require` from the client build because the `typeof window` test is constant there.
 */
export const catalogueFor = (locale: AppLocale): Messages => {
  if (typeof window === "undefined") {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require("./messages") as typeof import("./messages")).messagesFor(locale);
  }
  if (!browserMessages) throw new Error("catalogueFor: LocaleBridge has not rendered yet");
  return browserMessages;
};
