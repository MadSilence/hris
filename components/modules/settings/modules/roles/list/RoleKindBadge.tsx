import { useTranslations } from "next-intl";
import { Badge } from "@/components/desact/badge";
import type { Role } from "@/models/role/Role";
import { mandatoryKind } from "@/models/role/roleTraits";

/** What sets a role apart that every company has, beside its name. Manager needs no word: it follows the reporting line. */
export const RoleKindBadge: React.FC<{ role: Role }> = ({ role }) => {
  const t = useTranslations("roles.list");
  const kind = mandatoryKind(role);
  if (!kind || kind === "manager") return null;
  return <Badge variant="neutral">{t(`kind.${kind}`)}</Badge>;
};
