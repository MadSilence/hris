"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { unassignUserAction } from "@/components/audience/assignment/actions/assignmentActions";
import { assignableTypeOf } from "@/components/audience/assignment/assignableTypes";
import { AssignmentHistoryList, HistoryToggle } from "@/components/audience/assignment/history/AssignmentHistory";
import { useAssignedUsers } from "@/components/audience/assignment/hooks/useAssignedUsers";
import { useInvalidateAssignments } from "@/components/audience/assignment/hooks/useInvalidateAssignments";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useInvalidateLegalEntityQuery } from "@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity";
import { useInvalidateOfficeQuery } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { isUnread, MorePeople, PeopleUnread } from "@/components/modules/settings/shared/AssignedPeople";
import { SettingsCell, SettingsList, SettingsRow } from "@/components/modules/settings/shared/SettingsSheet";
import UserChip from "@/components/modules/settings/shared/UserChip/UserChip";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { showActionError } from "@/lib/errors/errorToast";
import type { AssignedUser } from "@/models/assignedUser";
import type { Place } from "@/models/place";
import { displayName } from "@/models/user/personName";
import { PLACES, type PlaceKind } from "./places";

const nameOf = (person: AssignedUser) => displayName(person) || person.email;

/** Who works in an office or is employed by a legal entity. */
export const PlacePeople: React.FC<{ kind: PlaceKind; place: Place; canEdit: boolean }> = ({ kind, place, canEdit }) => {
  const t = useTranslations("structure.places");
  const tKind = useTranslations("structure");
  const tPanel = useTranslations("settings.shared.assignedPanel");
  const tCommon = useTranslations("common");
  const basePath = `/${PLACES[kind].api}`;
  const refreshAssigned = useInvalidateAssignments();
  const refreshOffices = useInvalidateOfficeQuery();
  const refreshEntities = useInvalidateLegalEntityQuery();
  const [query, setQuery] = React.useState("");
  const typed = useDebouncedValue(query.trim(), 300);
  const people = useAssignedUsers(basePath, place.id, typed.length >= 2 ? typed : "");
  const [history, setHistory] = React.useState(false);
  const [removing, setRemoving] = React.useState<AssignedUser | null>(null);
  const [sending, setSending] = React.useState(false);
  const historyType = kind === "offices" ? undefined : assignableTypeOf(basePath);

  if (isUnread(people)) return <PeopleUnread people={people} />;
  // The words in the field and those answered both: a cleared search has not been answered yet.
  const searched = Boolean(query.trim() || typed) || people.isPlaceholderData;
  const hidden = people.limited && people.total > 0;
  if (!people.isLoading && people.items.length === 0 && !searched && !history) {
    return (
      <ListEmptyState
        scene="people"
        title={hidden ? tPanel("emptyHiddenTitle") : tPanel("emptyTitle")}
        description={hidden ? tPanel("emptyHiddenDescription") : tKind(`${kind}.noPeople`)}
      />
    );
  }

  const remove = async () => {
    if (!removing) return;
    setSending(true);
    try {
      const result = await unassignUserAction(basePath, place.id, removing.id);
      if (result.status === ActionStatus.ERROR) showActionError(result);
      else {
        await Promise.all([
          refreshAssigned(basePath),
          kind === "offices" ? refreshOffices() : refreshEntities(),
        ]);
      }
    } finally {
      setSending(false);
      setRemoving(null);
    }
  };

  const columns = [
    { label: tCommon("fields.name"), width: "minmax(0,1.3fr)" },
    { label: t("jobTitle"), width: "minmax(0,1fr)" },
    { label: kind === "offices" ? t("legalEntity") : t("office"), width: "minmax(0,1fr)" },
  ];

  return (
    <>
      <SettingsList
        wide={false}
        find={t("findPerson")}
        query={query}
        onQuery={setQuery}
        tools={historyType && <HistoryToggle showing={history} onChange={setHistory} />}
        columns={columns}
        loading={people.isLoading}
        nothingFound={!history && !people.isLoading && people.items.length === 0}
        instead={
          history && historyType ? (
            <AssignmentHistoryList assignableType={historyType} assignableId={place.id} />
          ) : undefined
        }
        after={<MorePeople people={people} />}
      >
        {people.items.map((person) => (
          <SettingsRow
            key={person.id}
            end={
              canEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={tPanel("unassignNamed", { name: nameOf(person) })}
                  onClick={() => setRemoving(person)}
                >
                  <Icon icon={Cancel01Icon} size="sm" />
                </Button>
              )
            }
          >
            <SettingsCell>
              <UserChip
                id={person.id}
                name={nameOf(person)}
                avatarUrl={person.avatarUrl}
              />
            </SettingsCell>
            <SettingsCell quiet>{person.jobName}</SettingsCell>
            <SettingsCell quiet>{kind === "offices" ? person.legalEntityName : person.officeName}</SettingsCell>
          </SettingsRow>
        ))}
      </SettingsList>
      <ConfirmActionModal
        isOpen={removing !== null}
        title={tPanel("unassignTitle")}
        description={removing ? tPanel("unassignBody", { name: nameOf(removing) }) : tPanel("unassignBodyUnnamed")}
        confirmLabel={tPanel("unassign")}
        destructive
        isLoading={sending}
        onConfirmAction={remove}
        onCancelAction={() => setRemoving(null)}
      />
    </>
  );
};
