"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { assignmentApplyAction } from "@/components/audience/assignment/actions/assignmentActions";
import { useInvalidateAssignments } from "@/components/audience/assignment/hooks/useInvalidateAssignments";
import { describeSkips } from "@/components/audience/assignment/assignmentSkips";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { NodRing } from "@/components/desact/nod";
import { NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useTeamPeople } from "@/components/modules/settings/modules/teams/hooks/useTeamPeople/useTeamPeople";
import { PersonFace } from "@/components/modules/settings/shared/PersonLine";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { cn } from "@/lib/cn";
import { messageForError } from "@/lib/errors/errorMessages";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { Team } from "@/models/teams";
import { displayName } from "@/models/user/personName";
import { isCalled, mayJoin } from "./teamList";
import { useRefreshUnits } from "@/components/modules/settings/shared/unitLifecycle";

/** Mounted while open. Whoever is in the team already is listed, so nobody looks for them in vain. */
export const AddTeamPeopleDialog: React.FC<{ team: Team; onClose: () => void }> = ({ team, onClose }) => {
  const t = useTranslations("structure.teams");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  const tAccess = useTranslations("access");
  const refreshAssigned = useInvalidateAssignments();
  const refresh = useRefreshUnits("teams");
  const people = useTeamPeople();
  const [query, setQuery] = React.useState("");
  const [picked, setPicked] = React.useState<ReadonlySet<string>>(new Set());
  const [leaving, setLeaving] = React.useState(false);
  const add = useMutation({
    mutationFn: async () =>
      unwrapAction(
        await assignmentApplyAction("/teams", team.id, {
          targetType: "USER",
          targetPayload: { userIds: [...picked] },
        }),
      ),
    onSuccess: (result) => {
      void refresh();
      void refreshAssigned("/teams");
      if (!result?.skipped?.length) onClose();
    },
  });
  // Stays to be read: a person who left since the list was opened is passed over, not refused.
  const skipped = add.isSuccess ? describeSkips(add.data?.skipped ?? [], tAccess) : null;

  const words = query.trim().toLowerCase();
  const shown = (people.data ?? []).filter((person) => mayJoin(person) && isCalled(person, words));
  const close = () => {
    if (add.isPending) return;
    if (picked.size > 0 && !add.isSuccess) setLeaving(true);
    else onClose();
  };
  const toggle = (id: string) =>
    setPicked((before) => {
      const next = new Set(before);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && close()}>
        <DialogContent size="lg" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{t("addPeople.title", { team: team.name })}</DialogTitle>
          </DialogHeader>
          {skipped ? <p className="m-0 text-body text-primary">{skipped}</p> : <>
          <div className="relative">
            <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-primary" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={tPlaces("findPerson")}
              aria-label={tPlaces("findPerson")}
              className="pl-10"
              autoFocus
            />
          </div>
          <div className="h-[312px] overflow-y-auto">
            {people.error ? (
              <ErrorState error={people.error} onRetry={() => void people.refetch()} />
            ) : !people.data ? (
              <div className="flex h-full items-center justify-center"><NodRing size="md" /></div>
            ) : shown.length === 0 ? (
              <NoResults title={words ? tCommon("emptyState.nothingCalled", { query: query.trim() }) : undefined} />
            ) : (
              <ul>
                {shown.map((person) => {
                  const inTeam = person.teamIds.includes(team.id);
                  return (
                    <li key={person.id} className="border-b border-divider last:border-b-0">
                      <label className={cn("flex h-[51px] items-center gap-3 text-body", inTeam ? "opacity-50" : "cursor-pointer")}>
                        {inTeam ? (
                          <span aria-hidden className="size-4 shrink-0" />
                        ) : (
                          <Checkbox
                            checked={picked.has(person.id)}
                            onCheckedChange={() => toggle(person.id)}
                            disabled={add.isPending}
                          />
                        )}
                        <PersonFace person={person} className="size-7" />
                        <span className="min-w-0 flex-1 truncate font-medium text-primary">{displayName(person) || person.email}</span>
                        <span className="max-w-[45%] shrink-0 truncate text-label font-normal text-secondary">
                          {inTeam ? t("addPeople.already") : person.departmentName}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <FormError message={add.error ? messageForError(add.error) : null} />
          </>}
          <DialogFooter>
            {skipped ? <Button type="button" onClick={onClose}>{tCommon("actions.done")}</Button> : <>
            <DialogCancel type="button" variant="secondary" disabled={add.isPending} onClick={close}>
              {tCommon("actions.cancel")}
            </DialogCancel>
            <Button type="button" disabled={picked.size === 0} loading={add.isPending} onClick={() => add.mutate()}>
              {picked.size === 0 ? t("addPeople.button") : t("addPeople.submit", { count: picked.size })}
            </Button>
            </>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={() => add.mutate()}
        onCancelAction={() => setLeaving(false)}
        onConfirmAction={onClose}
        changes={picked.size}
      />
    </>
  );
};
