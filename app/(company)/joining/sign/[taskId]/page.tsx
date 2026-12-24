import { getTranslations } from "next-intl/server";
import { hrisApiSigningService } from "@/api/modules/signing/services";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { SigningScreen } from "@/components/modules/signing/components/SigningScreen";
import { DeadLink, SigningLoadFailed } from "@/components/modules/signing/components/SigningPages";
import { isRefusal } from "@/lib/errors/isRefusal";
import { joinerHref } from "@/components/modules/lifecycle/joiner";

export async function generateMetadata() {
  const t = await getTranslations("signing");
  return { title: t("screen.sign") };
}

type Props = { params: Promise<{ taskId: string }>; searchParams: Promise<{ token?: string }> };

/**
 * A new joiner signs: the same screen as a guest's, opened from their link page with its
 * token. The code goes to their personal email; "Back to your tasks" returns to the page.
 */
export default async function JoinerSignPage({ params, searchParams }: Props) {
  const { taskId } = await params;
  const { token } = await searchParams;
  const t = await getTranslations("signing");
  const { brand } = await companyAuthBrand();
  const companyName = brand.kind === "company" ? brand.name : null;
  const logoUrl = brand.kind === "company" ? brand.logoUrl : null;
  if (!token) return <DeadLink company={companyName} logoUrl={logoUrl} />;
  try {
    const envelope = await hrisApiSigningService.joinerView(token, taskId);
    return (
      <SigningScreen
        party={{ kind: "joiner", token, taskId }}
        envelope={envelope}
        youSignerId={envelope.youSignerId ?? null}
        senderName={envelope.sentByName ?? companyName ?? ""}
        backHref={joinerHref.page(token)}
        backLabel={t("signed.tasks")}
        brand={{ companyName, logoUrl }}
      />
    );
  } catch (error) {
    if (!isRefusal(error)) return <SigningLoadFailed brand={{ companyName, logoUrl }} />;
    return <DeadLink company={companyName} logoUrl={logoUrl} />;
  }
}
