import { useTranslations } from "next-intl";
import { Badge } from "@/components/desact/badge";
import { mandatoryKind } from "@/models/role/roleTraits";
import type { Role } from "@/models/role/Role";

const LABEL = {
  systemOwner: "roles.table.system",
  default: "roles.table.default",
  admin: "roles.table.mandatory",
  manager: "roles.table.mandatory",
} as const;

/** What kind of mandatory role this is, beside its name; nothing for a company's own role. */
export function RoleKindBadge({ role, className }: { role: Role; className?: string }) {
  const t = useTranslations("settings");
  const kind = mandatoryKind(role);
  if (!kind) return null;
  return <Badge variant="neutral" className={className}>{t(LABEL[kind])}</Badge>;
}
