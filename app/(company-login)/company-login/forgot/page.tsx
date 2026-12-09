import { ForgotPasswordContainer } from "@/components/modules/passwordReset";
import { companyAuthBrand } from "@/api/modules/companyAddress";

/** `/login/forgot` on a company's address. */
export const dynamic = "force-dynamic";

export default async function ForgotPasswordPage() {
  const { brand } = await companyAuthBrand();
  return <ForgotPasswordContainer brand={brand} />;
}
