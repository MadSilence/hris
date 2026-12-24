import { getTranslations } from "next-intl/server";
import { MobileAvatarUpload } from "@/components/modules/firstRun/components/MobileAvatarUpload";
import { WelcomeFrame } from "@/components/modules/firstRun/components/FirstRunPieces";
import { hrisFirstRunService } from "@/api/modules/firstRun/services";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { LinkLoadFailed } from "@/components/feedback/LinkLoadFailed";
import { isRefusal } from "@/lib/errors/isRefusal";

export async function generateMetadata() {
  const t = await getTranslations("firstRun");
  return { title: t("mobileAvatar.title") };
}

type Props = { searchParams: Promise<{ token?: string }> };

/**
 * Where the phone's code lands: no session, a one-time token, in the welcome's white frame. Resolved on the server so
 * an expired or used code says so before the gallery opens.
 */
export default async function MobileAvatarPage({ searchParams }: Props) {
  const t = await getTranslations("firstRun");
  const { token } = await searchParams;
  const { brand } = await companyAuthBrand();
  const company = brand.kind === "company" ? { name: brand.name, logoUrl: brand.logoUrl ?? null } : { name: "", logoUrl: null };

  let unanswered = false;
  let person: { firstName: string | null; lastName: string | null } | null = null;
  if (token) {
    try {
      person = await hrisFirstRunService.resolveAvatarUploadToken(token);
    } catch (error) {
      // Expired, already used, or never existed — one answer, because the holder cannot act
      // differently on the difference and telling them apart says whose link it was.
      unanswered = !isRefusal(error);
    }
  }

  return (
    <WelcomeFrame company={company}>
      {unanswered ? (
        <LinkLoadFailed />
      ) : !token || !person ? (
        <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
          <h1 className="text-auth-title text-primary">{t("mobileAvatar.expired.title")}</h1>
          <p className="text-auth-lead text-secondary">{t("mobileAvatar.expired.body")}</p>
        </div>
      ) : (
        <MobileAvatarUpload token={token} firstName={person.firstName} lastName={person.lastName} company={company.name} />
      )}
    </WelcomeFrame>
  );
}
