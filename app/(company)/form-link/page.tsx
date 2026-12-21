import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { hrisApiFormsService } from "@/api/modules/forms/services";
import { ApiError, BackendUnavailableError } from "@/components/clients/exceptions";
import { FormLinkPage } from "@/components/modules/forms/fill";
import { JoinerDeadLink, JoinerLoadFailed, JoinerShell } from "@/components/modules/lifecycle/joiner";
import type { FormLinkView } from "@/models/forms";

export async function generateMetadata() {
  const t = await getTranslations("formsFill");
  return { title: t("joiner.title"), robots: { index: false, follow: false } };
}

type Props = { searchParams: Promise<{ token?: string }> };

/** A refusal is the link's own answer; anything else is the backend not answering. */
const isDeadLink = (error: unknown) =>
  error instanceof ApiError && !(error instanceof BackendUnavailableError) && (error.status ?? 500) < 500;

/**
 * A form sent to somebody without an account, opened from its email with no session: the token is the credential. Once
 * they have an account the link leads to the form in the app, where they sign in.
 */
export const dynamic = "force-dynamic";
export default async function FormLinkRoutePage({ searchParams }: Props) {
  const { token } = await searchParams;
  const { brand } = await companyAuthBrand();
  const companyName = brand.kind === "company" ? brand.name || null : null;
  const logoUrl = brand.kind === "company" ? brand.logoUrl : null;

  let view: FormLinkView | null = null;
  let dead = !token;
  if (token) {
    try {
      view = await hrisApiFormsService.linkView(token);
    } catch (error) {
      dead = isDeadLink(error);
    }
  }
  // Outside the failure handler: a redirect works by throwing.
  if (view?.appUrl) redirect(view.appUrl);
  if (token && view?.form) {
    return <FormLinkPage token={token} personName={view.personName} form={view.form} brand={{ companyName: view.companyName ?? companyName, logoUrl }} />;
  }
  return (
    <JoinerShell companyName={companyName} logoUrl={logoUrl}>
      {dead ? <JoinerDeadLink companyName={companyName} /> : <JoinerLoadFailed />}
    </JoinerShell>
  );
}
