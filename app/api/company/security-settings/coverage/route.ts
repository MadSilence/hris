import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { mfaRoutes } from "@/api/modules/mfa/routes";

/** Who the two-step requirement covers, and whether each has a factor. */
export const GET = apiRequestWrapper(async (req: Request) => mfaRoutes.securityCoverage(req));
