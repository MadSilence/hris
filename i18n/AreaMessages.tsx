import React from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { AREA_NAMESPACES, ROOT_NAMESPACES } from "./routeNamespaces";

/** Only these namespaces of the request's catalogue — what is serialised into the page for the browser. */
export const pickNamespaces = (messages: Record<string, unknown>, namespaces: readonly string[]) =>
  Object.fromEntries(namespaces.filter((n) => n in messages).map((n) => [n, messages[n]]));

/** The browser's catalogue for the shells: the namespaces every page reads (HARDENING_PLAN 5.6). */
export async function rootMessages() {
  return pickNamespaces((await getMessages()) as Record<string, unknown>, ROOT_NAMESPACES);
}

/**
 * An area of the app adds its own namespaces to the shells' (HARDENING_PLAN 5.6): a page no longer carries the whole
 * catalogue — about 490 KB of English — in its HTML. `area` is the folder under `app/`; `i18n/routeNamespaces.ts` is
 * generated from the imports, and `test/i18nRoutes` fails when a component reads a namespace its area is not given.
 */
export async function AreaMessages({ area, children }: { area: string; children: React.ReactNode }) {
  const namespaces = [...ROOT_NAMESPACES, ...(AREA_NAMESPACES[area] ?? [])];
  const messages = pickNamespaces((await getMessages()) as Record<string, unknown>, namespaces);
  return <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>;
}
