import type { Registered } from "@/api/modules/auth/services/hrisAuthSessionService";
import publicConfig from "@/config/publicConfig";
import { companyOrigin } from "@/lib/companyAddress";

/** Where a new company's first session opens: its own address, which the root cannot set cookies for. */
export const handoffAddress = ({ subdomain, handoffToken }: Registered): string =>
  `${companyOrigin(subdomain, publicConfig.web)}/api/auth/handoff?token=${encodeURIComponent(handoffToken)}`;
