import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LinkSquare02Icon } from "@hugeicons/core-free-icons";

import { hrisApiAuthService } from "@/api/modules/auth/services/hrisAuthService";
import type { PasswordResetPeekResponse } from "@/api/modules/auth/dto";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { LinkLoadFailed } from "@/components/feedback/LinkLoadFailed";
import { isRefusal } from "@/lib/errors/isRefusal";
import { ResetPasswordContainer } from "@/components/modules/auth/passwordReset";
import { AuthHeading, AuthSplit } from "@/components/modules/auth/layout";
import { buttonVariants } from "@/components/desact/button";

type Props = { searchParams: Promise<{ token?: string }> };

/**
 * `/login/reset?token=…` on a company's address — where the reset email lands. The link is
 * looked up here without being used, so a dead one says so instead of offering a form that cannot succeed.
 */
export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams;
  const t = await getTranslations("auth");
  const { brand } = await companyAuthBrand();

  let peek: PasswordResetPeekResponse | null = null;
  let unanswered = false;
  if (token) {
    try {
      peek = await hrisApiAuthService.peekPasswordReset(token);
    } catch (error) {
      unanswered = !isRefusal(error);
    }
  }

  if (unanswered) return <AuthSplit brand={brand}><LinkLoadFailed /></AuthSplit>;

  if (!token || !peek) {
    return (
      <AuthSplit brand={brand}>
        <AuthHeading icon={LinkSquare02Icon} title={t("reset.brokenTitle")} lead={t("reset.brokenBody")} />
        <Link href="/login/forgot" className={buttonVariants({ size: "lg", className: "w-full" })}>{t("reset.requestNew")}</Link>
      </AuthSplit>
    );
  }

  return (
    <ResetPasswordContainer
      brand={brand}
      token={token}
      email={peek.email}
      codeRequired={peek.codeRequired === true}
      connectedProviders={peek.connectedProviders ?? []}
    />
  );
}
