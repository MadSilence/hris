import { useTranslations } from "next-intl";
import type { Role } from "@/models/role/Role";
import { mandatoryKind } from "@/models/role/roleTraits";

/** What a role is for: ours for the roles every company has, whose stored text is not for reading; else the company's. */
export const useRoleAbout = () => {
  const t = useTranslations("roles");
  return (role: Role): string | undefined => {
    const kind = mandatoryKind(role);
    return kind ? t(`about.${kind}`) : role.description?.trim() || undefined;
  };
};
