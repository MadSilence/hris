import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { hrisApiSigningService } from "@/api/modules/signing/services";
import { isImpersonatingSession } from "@/api/modules/firstRun/services/hrisFirstRunService";
import { SigningScreen } from "@/components/modules/signing/components/SigningScreen";
import { ApiError, ForbiddenError, NotFoundError } from "@/components/clients/exceptions";
import { ErrorState } from "@/components/feedback/ErrorState";
import { LinkLoadFailed } from "@/components/feedback/LinkLoadFailed";
import { isRefusal } from "@/lib/errors/isRefusal";
import { messageForCode } from "@/lib/errors/errorMessages";

export async function generateMetadata() {
  const t = await getTranslations("signing");
  return { title: t("screen.sign") };
}

type Props = { params: Promise<{ id: string }> };

/**
 * The signing screen for a person in the company: opened from Home's "Do" card, the inbox
 * or the email. A full page over the app with its own top bar; read on the server, so a closed signing says so first.
 */
export default async function SignDocumentPage({ params }: Props) {
  const { id } = await params;
  const t = await getTranslations("signing");
  try {
    const envelope = await hrisApiSigningService.forSigner(id);
    return (
      <SigningScreen
        party={{ kind: "member", envelopeId: id }}
        envelope={envelope}
        youSignerId={envelope.youSignerId ?? null}
        senderName={envelope.sentByName ?? ""}
        backHref="/dashboard"
        backLabel={t("signed.home")}
        impersonated={await isImpersonatingSession()}
      />
    );
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    if (!(error instanceof ApiError) || !isRefusal(error)) return <LinkLoadFailed />;
    // An error does not cross to the browser as an object — its class and code are lost — so its words are chosen here.
    const message = messageForCode(error.code, error.message, error.params, await getLocale());
    const tCommon = await getTranslations("common");
    return (
      <ErrorState error={null} title={error instanceof ForbiddenError ? tCommon("access.private") : undefined} message={message} />
    );
  }
}
