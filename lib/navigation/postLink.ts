/*
 * A news post opens in a dialog over the page one was on (company-hub-post-dialog, C1): `/hub/news/{id}` is caught by
 * the app's `@modal` slot on a move inside the app, and a direct load draws it over the News list. The page under it
 * stays where it was scrolled, so a link to a post never scrolls the page (`scroll: false`).
 */

/** The address of one post — the same whether it opens over a page or from a link in an email. */
export const postHref = (id: string): string => `/hub/news/${encodeURIComponent(id)}`;

/** Whether an address is one post's (`/hub/news/{id}`), not the News list. */
export const isPostHref = (href: string): boolean => /^\/hub\/news\/[^/?#]+\/?(?:[?#].*)?$/.test(href);

/** `router.push` options for an address: a post keeps the page under it still; any other page scrolls as usual. */
export const navigationOptions = (href: string): { scroll: boolean } | undefined => (isPostHref(href) ? { scroll: false } : undefined);
