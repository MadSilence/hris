"use client";

import { useTranslations } from "next-intl";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";

type Mode = IdentityConnectionDTO["ssoMode"];

/** Who is logged out, or mailed, by turning the password off or back on — said before it is saved. */
export const ModeWarning: React.FC<{ from: Mode; to: Mode }> = ({ from, to }) => {
  const t = useTranslations("settings");
  if ((from === "REQUIRED") === (to === "REQUIRED")) return null;
  return (
    <p role="status" className="text-label font-normal text-primary">
      {to === "REQUIRED" ? t("identity.sso.requiredWarning") : t("identity.sso.leavingRequiredWarning")}
    </p>
  );
};
