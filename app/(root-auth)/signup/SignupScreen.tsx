import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { hrisAuthSessionService, type ProviderDraft } from "@/api/modules/auth/services/hrisAuthSessionService";
import { providerService } from "@/api/modules/provider";
import { RegistrationContainer } from "@/components/modules/trial/components/RegistrationContainer";
import publicConfig from "@/config/publicConfig";
import { SIGNUP_PROVIDER_COOKIE } from "@/config/security/sessionCookieNames";

/**
 * What `/signup` and `/signup/company` render. A server component: the provider draft's
 * cookie is read here. `requireDraft`: `/signup/company` alone.
 */
export async function SignupScreen({ provider, requireDraft = false }: { provider?: string; requireDraft?: boolean }) {
  const failed = provider === "GOOGLE" || provider === "MICROSOFT" ? provider : null;
  const draftToken = (await cookies()).get(SIGNUP_PROVIDER_COOKIE)?.value;
  // The email steps hold the address in the page, not the URL: a reload there starts again from the beginning.
  if (requireDraft && !draftToken) redirect("/signup");

  let draft: ProviderDraft | "expired" | null = null;
  if (draftToken) {
    try {
      draft = await hrisAuthSessionService.registrationProviderDraft(draftToken);
    } catch {
      draft = "expired";
    }
  }

  return (
    <RegistrationContainer
      rootDomain={publicConfig.web.rootDomain}
      providers={draft ? [] : await providerService.registrationProviders()}
      failedProvider={failed}
      providerDraft={draft}
    />
  );
}
