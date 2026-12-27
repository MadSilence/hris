"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useInvalidateAssignments } from "@/components/audience/assignment/hooks/useInvalidateAssignments";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { FormError } from "@/components/feedback/FormError";
import { useCreateTeam } from "@/components/modules/settings/modules/teams/hooks/useCreateTeam/useCreateTeam";
import { useTeamPeople } from "@/components/modules/settings/modules/teams/hooks/useTeamPeople/useTeamPeople";
import { PersonFace } from "@/components/modules/settings/shared/PersonLine";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { Combobox } from "@/components/ui/Combobox";
import { ConfirmCancelModal, submitFormIn } from "@/components/ui/ConfirmCancelModal";
import { messageForError } from "@/lib/errors/errorMessages";
import { canAccess } from "@/models/access";
import { displayName, legalName } from "@/models/user/personName";
import { mayJoin } from "./teamList";

/** Mounted while open. */
export const AddTeamDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const t = useTranslations("structure.teams");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const id = React.useId();
  const form = React.useRef<HTMLDivElement>(null);
  const refreshAssigned = useInvalidateAssignments();
  const create = useCreateTeam();
  const { access } = useAccess();
  // Which team somebody is in is said on the person, so placing them is a right over people.
  const canPlace = canAccess({ access, resource: "PEOPLE.PROFILE", action: "VIEW" });
  const people = useTeamPeople(canPlace);
  const [name, setName] = React.useState("");
  const [lead, setLead] = React.useState<PickedUser | null>(null);
  const [memberIds, setMemberIds] = React.useState<string[]>([]);
  const [tried, setTried] = React.useState(false);
  const [leaving, setLeaving] = React.useState(false);
  const nameError = tried && !name.trim() ? tShared("nameRequired") : null;

  const options = React.useMemo(
    () =>
      (people.data ?? []).filter(mayJoin).map((person) => ({
        value: person.id,
        label: displayName(person) || person.email,
        keywords: legalName(person),
        icon: <PersonFace person={person} />,
        trailing: <span className="ml-auto pl-3 text-label font-normal text-tertiary">{person.departmentName}</span>,
      })),
    [people.data],
  );

  const close = () => {
    if (create.isPending) return;
    if (name.trim() || lead || memberIds.length > 0) setLeaving(true);
    else onClose();
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!name.trim() || create.isPending) return;
    create.mutate(
      { name: name.trim(), leadId: lead?.id ?? null, memberIds },
      {
        onSuccess: () => {
          void refreshAssigned("/teams");
          onClose();
        },
      },
    );
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent ref={form} size="lg" aria-describedby={undefined}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>{t("create.title")}</DialogTitle>
            </DialogHeader>
            <SettingsField label={tCommon("fields.name")} htmlFor={`${id}-name`} error={nameError} required>
              <Input
                id={`${id}-name`}
                value={name}
                maxLength={255}
                onChange={(event) => setName(event.target.value)}
                aria-required
                aria-invalid={Boolean(nameError) || undefined}
                disabled={create.isPending}
                autoFocus
              />
            </SettingsField>
            <SettingsField label={t("lead")} htmlFor={`${id}-lead`}>
              <UserPickerField id={`${id}-lead`} value={lead} onChange={setLead} disabled={create.isPending} />
            </SettingsField>
            {canPlace && <SettingsField
              label={t("list.members")}
              htmlFor={`${id}-members`}
              hint={t("create.membersHint")}
              error={people.error ? messageForError(people.error) : null}
            >
              <Combobox
                id={`${id}-members`}
                multiple
                chips
                options={options}
                value={memberIds}
                onChange={setMemberIds}
                placeholder={t("create.addPerson")}
                findLabel={t("create.addPerson")}
                disabled={create.isPending}
              />
            </SettingsField>}
            <FormError message={create.error ? messageForError(create.error) : null} />
            <DialogFooter>
              <DialogCancel type="button" variant="secondary" disabled={create.isPending} onClick={close}>
                {tCommon("actions.cancel")}
              </DialogCancel>
              <Button type="submit" loading={create.isPending}>{t("create.title")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={() => submitFormIn(form)}
        onCancelAction={() => setLeaving(false)}
        changes={[name.trim(), lead, memberIds.length > 0].filter(Boolean).length}
        onConfirmAction={onClose}
      />
    </>
  );
};
