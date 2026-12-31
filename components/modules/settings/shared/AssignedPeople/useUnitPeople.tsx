import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { unassignUserAction } from "@/components/audience/assignment/actions/assignmentActions";
import { useInvalidateAssignments } from "@/components/audience/assignment/hooks/useInvalidateAssignments";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { ActionStatus } from "@/components/models/ActionStatus";
import { SettingsCell, SettingsRow } from "@/components/modules/settings/shared/SettingsSheet";
import { useRefreshUnits } from "@/components/modules/settings/shared/unitLifecycle";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { showActionError } from "@/lib/errors/errorToast";
import type { AssignedUser } from "@/models/assignedUser";
import type { CompanyUnitKind } from "@/models/placement";
import { displayName } from "@/models/user/personName";

/** What each kind's list says of a person after the name and the job. */
const BRINGS = {
  offices: { value: "legalEntityName", words: "places.legalEntity" },
  "legal-entities": { value: "officeName", words: "places.office" },
  departments: { value: "departmentName", words: "departments.list.department" },
  teams: { value: "departmentName", words: "teams.department" },
} as const satisfies Record<CompanyUnitKind, { value: keyof AssignedUser; words: string }>;

const nameOf = (person: AssignedUser) => displayName(person) || person.email;

/** The cross at the end of a row; with a reason it stays in reach of the keyboard, says why and does nothing. */
const RemovePerson: React.FC<{ label: string; whyNot?: string; onRemove: () => void }> = ({ label, whyNot, onRemove }) => {
  const cross = (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      aria-disabled={whyNot ? true : undefined}
      className="aria-disabled:cursor-default aria-disabled:opacity-40"
      onClick={whyNot ? undefined : onRemove}
    >
      <Icon icon={Cancel01Icon} size="sm" />
    </Button>
  );
  if (!whyNot) return cross;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{cross}</TooltipTrigger>
      <TooltipContent>{whyNot}</TooltipContent>
    </Tooltip>
  );
};

/** The people of one unit as a table: its columns, its rows and, for whoever may, the question that takes one out. */
export const useUnitPeople = (
  kind: CompanyUnitKind,
  id: string,
  people: AssignedUser[],
  canRemove: boolean,
  /** The one who leads the unit: always in it, so never taken out. */
  leadId?: string | null,
) => {
  const t = useTranslations("structure");
  const tPanel = useTranslations("settings.shared.assignedPanel");
  const tCommon = useTranslations("common");
  const refreshAssigned = useInvalidateAssignments();
  const refresh = useRefreshUnits(kind);
  const [removing, setRemoving] = React.useState<AssignedUser | null>(null);
  const [sending, setSending] = React.useState(false);
  const { value, words } = BRINGS[kind];
  const inTeam = kind === "teams";
  const isPlace = kind === "offices" || kind === "legal-entities";

  const remove = async () => {
    if (!removing) return;
    setSending(true);
    try {
      const result = await unassignUserAction(`/${kind}`, id, removing.id);
      if (result.status === ActionStatus.ERROR) showActionError(result);
      else await Promise.all([refreshAssigned(`/${kind}`), refresh()]);
    } finally {
      setSending(false);
      setRemoving(null);
    }
  };

  const columns = [
    { label: tCommon("fields.name"), width: inTeam ? "minmax(0,1.1fr)" : "minmax(0,1.3fr)" },
    { label: t("places.jobTitle"), width: "minmax(0,1fr)" },
    { label: t(words), width: inTeam ? "minmax(0,0.8fr)" : "minmax(0,1fr)" },
  ];

  const rows = people.map((person) => (
    <SettingsRow
      key={person.id}
      end={
        canRemove && (
          <RemovePerson
            label={tPanel("unassignNamed", { name: nameOf(person) })}
            whyNot={leadId && person.id === leadId ? t("teams.people.leadStays") : undefined}
            onRemove={() => setRemoving(person)}
          />
        )
      }
    >
      <SettingsCell>
        <UserChip leading id={person.id} name={nameOf(person)} avatarUrl={person.avatarUrl} />
      </SettingsCell>
      <SettingsCell quiet={isPlace}>{person.jobName}</SettingsCell>
      <SettingsCell quiet>{person[value]}</SettingsCell>
    </SettingsRow>
  ));

  const name = removing && nameOf(removing);
  const body = inTeam
    ? name ? t("teams.people.removeBody", { name }) : t("teams.people.removeBodyAnonymous")
    : name ? tPanel("unassignBody", { name }) : tPanel("unassignBodyUnnamed");
  const question = (
    <ConfirmActionModal
      isOpen={removing !== null}
      title={inTeam ? t("teams.people.removeTitle") : tPanel("unassignTitle")}
      description={body}
      confirmLabel={inTeam ? tCommon("actions.remove") : tPanel("unassign")}
      destructive
      isLoading={sending}
      onConfirmAction={remove}
      onCancelAction={() => setRemoving(null)}
    />
  );

  return { columns, rows, question };
};
