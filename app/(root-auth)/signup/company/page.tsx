import { SignupScreen } from "../SignupScreen";

/**
 * `<root>/signup/company` — "Create your company". Back from Google or Microsoft the draft's cookie opens the provider
 * draft's step here; without one (a reload after the email path) it starts again from the beginning.
 */
export const dynamic = "force-dynamic";

export default async function SignupCompanyPage({ searchParams }: { searchParams: Promise<{ provider?: string }> }) {
  const { provider } = await searchParams;
  return <SignupScreen provider={provider} requireDraft />;
}
