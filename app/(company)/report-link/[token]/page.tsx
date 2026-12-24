import { getTranslations } from "next-intl/server";
import { hrisApiReportsService } from "@/api/modules/reports/services";
import type { ReportPublicDTO } from "@/api/modules/reports/dto";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { isRefusal } from "@/lib/errors/isRefusal";
import { PublicReportPage } from "@/components/modules/reports/components/PublicReport";

export async function generateMetadata() {
  const t = await getTranslations("share");
  return { title: t("publicLink.off"), robots: { index: false, follow: false } };
}

type Props = { params: Promise<{ token: string }> };

/**
 * A report's public link, opened by someone outside the company with no session: the frozen snapshot behind the
 * token, in the company's colour and name. A link the
 * backend refuses is a dead link, whatever the reason; one it did not answer for may be fine.
 */
export default async function PublicReportLinkPage({ params }: Props) {
  const { token } = await params;
  const { brand } = await companyAuthBrand();
  const guestBrand = {
    companyName: brand.kind === "company" ? brand.name : null,
    logoUrl: brand.kind === "company" ? brand.logoUrl : null,
  };
  let report: ReportPublicDTO | null = null;
  let unanswered = false;
  try {
    report = await hrisApiReportsService.openPublic(token);
  } catch (error) {
    unanswered = !isRefusal(error);
  }
  return <PublicReportPage report={report} unanswered={unanswered} brand={guestBrand} />;
}
