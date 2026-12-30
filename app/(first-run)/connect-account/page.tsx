import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { companyAuthBrand } from "@/api/modules/companyAddress";
import { personalSignInService } from "@/api/modules/identity/services";
import { isSharedProvider } from "@/api/modules/provider";
import { ConnectOffer } from "@/components/modules/identity/components/ConnectOffer";
import { APP_HOME } from "@/lib/companyAddress";

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return { title: t("connectOffer.title") };
}

type Props = { searchParams: Promise<{ provider?: string; inUse?: string }> };

/**
 * "Log in faster next time", between the login after a forgotten password and Home. Opening it counts; when there is
 * nothing to offer, or nobody can say, the person goes straight on. `?provider=GOOGLE` is a failed round trip's return.
 */
export default async function ConnectAccountPage({ searchParams }: Props) {
  const { provider, inUse } = await searchParams;
  const offer = await personalSignInService.openConnectOffer().catch(() => null);
  if (!offer?.providers.length) redirect(APP_HOME);

  const { brand } = await companyAuthBrand();
  return (
    <ConnectOffer
      brand={brand}
      providers={offer.providers}
      failure={isSharedProvider(provider) ? { provider, inUse: inUse === "1" } : null}
    />
  );
}
