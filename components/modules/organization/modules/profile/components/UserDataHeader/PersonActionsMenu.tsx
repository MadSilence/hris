"use client";

import { useTranslations } from "next-intl";
import {
  Cancel01Icon,
  Delete02Icon,
  HierarchyIcon,
  Key01Icon,
  Login03Icon,
  Logout03Icon,
  Mail01Icon,
  Rocket01Icon,
  UnavailableIcon,
  UserAccountIcon,
  UserAdd01Icon,
  UserCheck01Icon,
  UserRemove01Icon,
  UserSwitchIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useStartImpersonation } from "@/components/modules/auth/impersonation/hooks/useStartImpersonation";
import { useProfileEditGuard } from "@/components/modules/organization/modules/profile/context/ProfileEditGuard";
import { RowAction, RowActionDestructive, RowActionSeparator, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import type { ProcessType } from "@/models/lifecycle";
import type { User } from "@/models/user/User";
import type { headerActionsOf, menuStatusOf } from "./headerStatus";
import { useHint } from "@/components/modules/hints";

/** A window the header opens over the profile. */
export type HeaderWindow =
  | "invite" | "account" | "emails" | "delegate" | "password" | "terminate" | "inactive" | "active" | "rehire" | "cancelInvite" | "delete";

type May = ReturnType<typeof headerActionsOf>;
type MenuStatus = ReturnType<typeof menuStatusOf>;

const hasSecondGroup = (may: May, menuStatus: MenuStatus) =>
  (may.startOnboarding && menuStatus === "active") || may.startOffboarding || may.terminate || may.setInactive
  || may.setActive || may.rehire || may.cancelInvitation;

/** View in org chart is always there, so the menu shows whenever anything else would. */
export const hasPersonActions = (may: May, menuStatus: MenuStatus) =>
  may.impersonate || may.manageAccount || may.seeEmails || may.chooseDelegate || may.changeOwnPassword || may.startOnboarding
  || hasSecondGroup(may, menuStatus) || may.delete;

/** The header's ⋯: what the reader may do about this person. */
export function PersonActionsMenu({
  user,
  firstName,
  may,
  menuStatus,
  onOpenAction,
  onStartAction,
}: {
  user: User;
  firstName: string;
  may: May;
  menuStatus: MenuStatus;
  onOpenAction: (window: HeaderWindow) => void;
  onStartAction: (type: ProcessType) => void;
}) {
  const t = useTranslations("organization");
  const { leaveTo } = useProfileEditGuard();
  const startImpersonation = useStartImpersonation();
  const hint = useHint("log-in-as", Boolean(may.impersonate), { values: { name: firstName } });
  return (
    <RowActionsMenu label={t("profile.header.personActions")} trigger="secondary" hint={hint}>
      {/* The chart opens with this person picked and centred (`?person=`). Shown whenever the menu is. */}
      <RowAction
        icon={<Icon icon={HierarchyIcon} size="sm" />}
        onClick={() => leaveTo(`/organization/chart?person=${encodeURIComponent(user.id)}`)}
      >
        {t("profile.header.viewInOrgChart")}
      </RowAction>
      {may.impersonate && (
        <RowAction
          icon={<Icon icon={Login03Icon} size="sm" />}
          onClick={() => { if (!startImpersonation.isPending) startImpersonation.mutate({ targetUserId: user.id }); }}
        >
          {t("profile.header.loginAsName", { name: firstName })}
        </RowAction>
      )}
      {/* Sign-in, sessions, the data export and blocking live in one dialog. */}
      {may.manageAccount && (
        <RowAction icon={<Icon icon={UserAccountIcon} size="sm" />} onClick={() => onOpenAction("account")}>
          {t("profile.header.manageAccount")}
        </RowAction>
      )}
      {may.seeEmails && (
        <RowAction icon={<Icon icon={Mail01Icon} size="sm" />} onClick={() => onOpenAction("emails")}>
          {t("profile.header.emailsSent")}
        </RowAction>
      )}
      {may.chooseDelegate && (
        <RowAction icon={<Icon icon={UserSwitchIcon} size="sm" />} onClick={() => onOpenAction("delegate")}>
          {t("profile.header.chooseDelegate")}
        </RowAction>
      )}
      {/* In the kebab like every other action on a profile — the own one is no exception. */}
      {may.changeOwnPassword && (
        <RowAction icon={<Icon icon={Key01Icon} size="sm" />} onClick={() => onOpenAction("password")}>
          {t("profile.header.changePassword")}
        </RowAction>
      )}
      {may.startOnboarding && (menuStatus === "draft" || menuStatus === "joining") && (
        <RowAction icon={<Icon icon={Rocket01Icon} size="sm" />} onClick={() => onStartAction("ONBOARDING")}>
          {t("profile.header.startOnboarding")}
        </RowAction>
      )}

      {hasSecondGroup(may, menuStatus) && <RowActionSeparator />}
      {may.startOnboarding && menuStatus === "active" && (
        <RowAction icon={<Icon icon={Rocket01Icon} size="sm" />} onClick={() => onStartAction("ONBOARDING")}>
          {t("profile.header.startOnboarding")}
        </RowAction>
      )}
      {may.startOffboarding && (
        <RowAction icon={<Icon icon={Logout03Icon} size="sm" />} onClick={() => onStartAction("OFFBOARDING")}>
          {t("profile.header.startOffboarding")}
        </RowAction>
      )}
      {/* Ink text with a red icon: it ends something, and it can be undone. */}
      {may.terminate && (
        <RowAction
          icon={<Icon icon={UnavailableIcon} size="sm" className="text-danger-text" />}
          onClick={() => onOpenAction("terminate")}
        >
          {t("profile.header.terminate")}
        </RowAction>
      )}
      {may.setInactive && (
        <RowAction
          icon={<Icon icon={UserRemove01Icon} size="sm" className="text-danger-text" />}
          title={t("profile.header.setInactiveHint")}
          onClick={() => onOpenAction("inactive")}
        >
          {t("profile.header.setInactive")}
        </RowAction>
      )}
      {may.rehire && (
        <RowAction icon={<Icon icon={UserAdd01Icon} size="sm" />} onClick={() => onOpenAction("rehire")}>
          {t("profile.header.rehire")}
        </RowAction>
      )}
      {may.setActive && (
        <RowAction icon={<Icon icon={UserCheck01Icon} size="sm" />} onClick={() => onOpenAction("active")}>
          {t("profile.header.setActive")}
        </RowAction>
      )}
      {may.cancelInvitation && (
        <RowAction
          icon={<Icon icon={Cancel01Icon} size="sm" className="text-danger-text" />}
          onClick={() => onOpenAction("cancelInvite")}
        >
          {t("profile.header.cancelInvitation")}
        </RowAction>
      )}
      {may.delete && (
        <RowActionDestructive
          icon={<Icon icon={Delete02Icon} size="sm" />}
          onClick={() => onOpenAction("delete")}
        >
          {t("profile.header.deleteProfile")}
        </RowActionDestructive>
      )}
    </RowActionsMenu>
  );
}
