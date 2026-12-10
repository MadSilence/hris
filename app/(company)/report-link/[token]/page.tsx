import { getTranslations } from "next-intl/server";
import { hrisApiReportsService } from "@/api/modules/reports/services";
import type { ReportPublicDTO } from "@/api/modules/reports/dto";
import { companyAuthBrand } from "@/api/modules/companyAddress";
import { PublicReportPage } from "@/components/modules/reports/components/PublicReport";

export async function generateMetadata() {
  const t = await getTranslations("share");
  return { title: t("publicLink.off"), robots: { index: false, follow: false } };
}

type Props = { params: Promise<{ token: string }> };

/**
 * A report's public link, opened by someone outside the company with no session: the frozen snapshot behind the
 * token, in the company's colour and name. A link that cannot be read is a dead link, whatever the reason.
 */
export default async function PublicReportLinkPage({ params }: Props) {
  const { token } = await params;
  const { brand } = await companyAuthBrand();
  const guestBrand = {
    companyName: brand.kind === "company" ? brand.name : null,
    logoUrl: brand.kind === "company" ? brand.logoUrl : null,
  };
  let report: ReportPublicDTO | null = null;
  try {
    report = await hrisApiReportsService.openPublic(token);
  } catch {
    report = null;
  }
  return <PublicReportPage report={report} brand={guestBrand} />;
}
