import { useTranslations } from "next-intl";
import type { Role } from "@/models/role/Role";
import { mandatoryKind } from "@/models/role/roleTraits";

/** What a role is for: the company's words, or ours for the roles every company has. */
export const useRoleAbout = () => {
  const t = useTranslations("roles");
  return (role: Role): string | undefined => {
    const kind = mandatoryKind(role);
    return role.description?.trim() || (kind ? t(`about.${kind}`) : undefined);
  };
};
