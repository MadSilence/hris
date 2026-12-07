import { SignupScreen } from "./SignupScreen";

/**
 * `<root>/signup` — registering a company, in noddo's own look. Back from Google or Microsoft, the draft's cookie opens
 * the company step instead (or its expired state). `/trial`, its old address, redirects here (`hostRouting.ts`).
 * Google and Microsoft are offered only when the installation has their applications configured.
 */
export const dynamic = "force-dynamic";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ provider?: string }> }) {
  const { provider } = await searchParams;
  return <SignupScreen provider={provider} />;
}
