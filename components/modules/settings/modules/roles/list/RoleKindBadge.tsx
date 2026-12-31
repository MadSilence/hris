import { useTranslations } from "next-intl";
import { Badge } from "@/components/desact/badge";
import type { Role } from "@/models/role/Role";
import { mandatoryKind } from "@/models/role/roleTraits";

/** What sets a role apart that every company has, beside its name. */
export const RoleKindBadge: React.FC<{ role: Role }> = ({ role }) => {
  const t = useTranslations("roles.list");
  const kind = mandatoryKind(role);
  if (!kind) return null;
  return <Badge variant="neutral" className="h-[22px] rounded-pill">{t(`kind.${kind}`)}</Badge>;
};
