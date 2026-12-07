import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { LinkSquare02Icon } from "@hugeicons/core-free-icons";

import { companyAuthBrand } from "@/api/modules/companyAddress";
import { hrisOAuthService, type OAuthAnswer } from "@/api/modules/oauth/services";
import { AuthHeading, AuthSplit } from "@/components/modules/auth/layout";
import { OAuthConsent } from "@/components/modules/oauth";

/**
 * `/oauth/authorize` — an outside client asks to act as the signed-in person (INTEGRATION_FOUNDATION_PLAN.md 1.3).
 * Signing in comes first, as on any page of the company (`proxy.ts` sends a visitor with no session to the login, which
 * returns here). Behind `APP_OAUTH_ENABLED` until its spec is `ready` (8.4); never shipped on.
 */
export const dynamic = "force-dynamic";

const PARAMS = ["client_id", "redirect_uri", "response_type", "code_challenge", "code_challenge_method", "state", "resource", "scope"];

export default async function OAuthAuthorizePage({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  if (process.env.APP_OAUTH_ENABLED !== "true") notFound();
  const query = await searchParams;
  const params: Record<string, string> = {};
  for (const key of PARAMS) {
    const value = query[key];
    if (typeof value === "string") params[key] = value;
  }
  const t = await getTranslations("auth.oauth");
  const { brand } = await companyAuthBrand();

  let answer: OAuthAnswer | null = null;
  try {
    answer = await hrisOAuthService.consent(params);
  } catch {
    // Unknown client, a redirect it never registered: nothing to send back to, so it is said here (RFC 6749 § 4.1.2.1).
    answer = null;
  }
  if (answer?.redirect) redirect(answer.redirect);

  return (
    <AuthSplit brand={brand}>
      {answer?.consent ? (
        <>
          <AuthHeading icon={LinkSquare02Icon} title={t("title", { client: answer.consent.clientName })} />
          <OAuthConsent consent={answer.consent} params={params} />
        </>
      ) : (
        <AuthHeading icon={LinkSquare02Icon} title={t("brokenTitle")} lead={t("brokenBody")} />
      )}
    </AuthSplit>
  );
}
