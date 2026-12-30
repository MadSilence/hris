import { getTranslations } from "next-intl/server";
import { MobileAvatarUpload } from "@/components/modules/firstRun/components/MobileAvatarUpload";
import { WelcomeFrame } from "@/components/modules/firstRun/components/FirstRunPieces";
import { DeadPhotoCode, type DeadCode } from "@/components/modules/firstRun/components/DeadPhotoCode";
import { hrisFirstRunService } from "@/api/modules/firstRun/services";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { LinkLoadFailed } from "@/components/feedback/LinkLoadFailed";
import { ApiError } from "@/components/clients/exceptions";
import { errorCodes } from "@/lib/errors/codes";
import { isRefusal } from "@/lib/errors/isRefusal";

export async function generateMetadata() {
  const t = await getTranslations("firstRun");
  return { title: t("mobileAvatar.title") };
}

type Props = { searchParams: Promise<{ token?: string }> };

/**
 * Where the phone's code lands: no session, a one-time token, in the welcome's white frame. Resolved on the server so
 * a code that opens nothing says so before the gallery does.
 */
export default async function MobileAvatarPage({ searchParams }: Props) {
  const { token } = await searchParams;
  const { brand } = await companyAuthBrand();
  const company = brand.kind === "company" ? { name: brand.name, logoUrl: brand.logoUrl ?? null } : { name: "", logoUrl: null };

  let unanswered = false;
  let dead: DeadCode = "expired";
  let person: { firstName: string | null; lastName: string | null } | null = null;
  if (token) {
    try {
      person = await hrisFirstRunService.resolveAvatarUploadToken(token);
    } catch (error) {
      // Expired, already used and never existed are one answer: the holder cannot act on the difference.
      unanswered = !isRefusal(error);
      if (error instanceof ApiError && error.code === errorCodes.avatar.AVATAR_UPLOAD_LINK_REPLACED) dead = "replaced";
    }
  }

  return (
    <WelcomeFrame company={company}>
      {unanswered ? (
        <LinkLoadFailed />
      ) : !token || !person ? (
        <DeadPhotoCode why={dead} />
      ) : (
        <MobileAvatarUpload token={token} firstName={person.firstName} lastName={person.lastName} company={company.name} />
      )}
    </WelcomeFrame>
  );
}
