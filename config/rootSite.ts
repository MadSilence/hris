/**
 * Whether the root site (landing, trial, "Log in to your company") is open: closed unless `APP_ROOT_SITE_OPEN=true`.
 * Server-only — in the browser it reads as closed. The backend's twin is `APP_REGISTRATION_ENABLED`.
 */
export const rootSiteOpen = (): boolean => process.env.APP_ROOT_SITE_OPEN === "true";
