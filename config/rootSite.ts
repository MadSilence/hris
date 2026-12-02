/**
 * Whether the root site is open: the landing pages, the trial and "Log in to your company" on `<root>`, and the links
 * from a company's own pages that lead there. **Closed unless `APP_ROOT_SITE_OPEN=true`** (2026-12-02,
 * `NEED_TO_DISCUSS.md` § 50) — the table it switches is `lib/companyAddress/hostRouting.ts`.
 *
 * Server-only: the variable has no `NEXT_PUBLIC_` prefix, so in the browser it reads as closed. The backend's twin is
 * `APP_REGISTRATION_ENABLED`, which refuses registration itself.
 */
export const rootSiteOpen = (): boolean => process.env.APP_ROOT_SITE_OPEN === "true";
