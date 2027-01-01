"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, CheckmarkBadge01Icon, PlusSignIcon, UserCheck01Icon, UserStar01Icon } from "@hugeicons/core-free-icons";
import { TimeOffPolicyApproverType } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { DragHandle, SortableList } from "@/components/modules/settings/modules/profileFields/SortableList";
import { PersonFace } from "@/components/ui/PersonLine";
import { cn } from "@/lib/cn";
import { emptySegment } from "@/models/segment/Segment";
import { ListError } from "@/components/ui/PeoplePicker";
import { displayName } from "@/models/user/personName";
import type { User } from "@/models/user/User";
import { Choice, IconTile, NumberBox, PictureCards, Words } from "../../wizard/parts";
import type { ApproverDraft, HowDraft } from "./approvalDraft";
import { useApprovalWords } from "./useApprovalWords";

const RELATED = [
  TimeOffPolicyApproverType.Manager,
  TimeOffPolicyApproverType.ManagersManager,
  TimeOffPolicyApproverType.DepartmentLead,
  TimeOffPolicyApproverType.TeamLead,
] as const;

/** Whether somebody approves, who, and how several of them decide. */
export const HowFields: FC<{
  value: HowDraft;
  onChange: (value: HowDraft) => void;
  people: Record<string, User | undefined>;
}> = ({ value, onChange, people }) => {
  const t = useTranslations("timeOff.approval");
  const { approverName } = useApprovalWords(people);
  const several = value.approvers.length > 1;
  const remove = (key: string) => onChange({ ...value, approvers: value.approvers.filter((one) => one.key !== key) });

  return (
    <div className="flex flex-col gap-4">
      <PictureCards
        label={t("question")}
        value={value.required ? "someone" : "auto"}
        onChange={(v) => onChange({ ...value, required: v === "someone" })}
        options={[
          { value: "someone", title: t("someone"), text: t("someoneText"), caption: t("someoneCaption"), picture: <IconTile icon={UserCheck01Icon} /> },
          { value: "auto", title: t("auto"), text: t("autoText"), caption: t("autoCaption"), picture: <IconTile icon={CheckmarkBadge01Icon} /> },
        ]}
      />
      {value.required ? (
        <>
          {several ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Words>{t("howTheyApprove")}</Words>
              <Choice
                label={t("howTheyApprove")}
                value={value.mode}
                onChange={(mode) => onChange({ ...value, mode })}
                options={[
                  { value: "SEQUENTIAL", label: t("oneByOne") },
                  { value: "ALL", label: t("all") },
                  { value: "N_OF_M", label: t("some") },
                ]}
              />
              {value.mode === "N_OF_M" ? (
                <>
                  <NumberBox label={t("howMany")} value={String(value.count || "")} onChange={(v) => onChange({ ...value, count: Math.floor(Number(v)) || 0 })} />
                  <Words>{t("ofThem", { count: value.approvers.length })}</Words>
                </>
              ) : null}
            </div>
          ) : null}
          <div>
            <ol>
              <SortableList items={value.approvers} nameOf={approverName} onChange={(approvers) => onChange({ ...value, approvers })}>
                {(approver, sortable, index) => {
                  const person = approver.userId ? people[approver.userId] : undefined;
                  const name = approverName(approver);
                  return (
                    <li
                      ref={sortable.setNodeRef}
                      style={sortable.style}
                      className={cn("flex min-h-14 items-center gap-3 border-t border-divider bg-card pr-1", sortable.isDragging && "z-10 shadow-drag")}
                    >
                      {several ? <DragHandle sortable={sortable} name={name} /> : null}
                      {several && value.mode === "SEQUENTIAL" ? (
                        <span className="w-4 text-center text-label text-tertiary tabular-nums">{index + 1}</span>
                      ) : null}
                      <Approver person={person} name={name} about={
                        approver.type === TimeOffPolicyApproverType.SpecificUser ? person?.jobName ?? null : t(`about.${approver.type}`)
                      } />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("removeApprover", { name })}
                        onClick={() => remove(approver.key)}
                        className="ml-auto text-tertiary"
                      >
                        <Icon icon={Cancel01Icon} size="sm" />
                      </Button>
                    </li>
                  );
                }}
              </SortableList>
            </ol>
            <AddApprover
              taken={value.approvers}
              onAdd={(approver) => onChange({ ...value, approvers: [...value.approvers, approver] })}
            />
            {several && value.mode === "SEQUENTIAL" ? <p className="text-hint text-tertiary">{t("dragHint")}</p> : null}
          </div>
        </>
      ) : (
        <p className="text-hint text-tertiary">{t("autoHint")}</p>
      )}
    </div>
  );
};

/** A face or the sign of "somebody's manager", the name, and a line under it. */
export const Approver: FC<{ person?: User; name: string; about: string | null }> = ({ person, name, about }) => (
  <>
    {person ? (
      <PersonFace person={person} className="size-8" />
    ) : (
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-pill bg-mist text-tertiary">
        <Icon icon={UserStar01Icon} size="sm" />
      </span>
    )}
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-body font-medium text-primary">{name}</span>
      {about ? <span className="truncate text-hint text-tertiary">{about}</span> : null}
    </span>
  </>
);

const AddApprover: FC<{ taken: ApproverDraft[]; onAdd: (approver: ApproverDraft) => void }> = ({ taken, onAdd }) => {
  const t = useTranslations("timeOff.approval");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const settled = useDebouncedValue(query, 250);
  const found = useSegmentResolve(emptySegment(), open, settled);
  const related = RELATED.filter((type) =>
    !taken.some((one) => one.type === type) && t(`who.${type}`).toLowerCase().includes(query.trim().toLowerCase()));
  const people = found.items.filter((person) => !taken.some((one) => one.userId === person.id));
  const failed = found.isError && found.items.length === 0;
  const add = (type: TimeOffPolicyApproverType, userId: string | null) => {
    onAdd({ key: userId ?? type, type, userId });
    setOpen(false);
    setQuery("");
  };
  const item = "flex min-h-11 w-full items-center gap-3 rounded-control px-2 py-1 text-left outline-none hover:bg-accent-subtle focus-visible:bg-accent-subtle";
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex h-12 w-full items-center gap-2 border-t border-divider text-body font-medium text-accent-text outline-none focus-visible:shadow-focus"
        >
          <Icon icon={PlusSignIcon} size="sm" />
          {t("addPerson")}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" side="bottom" className="w-80 p-2">
        <Input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("findPerson")} aria-label={t("findPerson")} />
        <div className="mt-2 max-h-72 overflow-y-auto">
          {related.length > 0 ? (
            <>
              <p className="px-2 py-1 text-hint text-tertiary">{t("basedOnPerson")}</p>
              {related.map((type) => (
                <button key={type} type="button" className={item} onClick={() => add(type, null)}>
                  <Approver name={t(`who.${type}`)} about={t(`about.${type}`)} />
                </button>
              ))}
            </>
          ) : null}
          {people.length > 0 ? <p className="px-2 py-1 text-hint text-tertiary">{t("people")}</p> : null}
          {people.map((person) => (
            <button key={person.id} type="button" className={item} onClick={() => add(TimeOffPolicyApproverType.SpecificUser, person.id)}>
              <PersonFace person={person} className="size-8" />
              <span className="min-w-0 truncate text-body font-medium text-primary">{displayName(person) || person.email}</span>
            </button>
          ))}
          {failed ? <ListError onRetry={() => void found.refetch()} /> : null}
          {!found.isLoading && !failed && related.length === 0 && people.length === 0 ? (
            <p className="px-2 py-3 text-body text-tertiary">{t("nobodyFound")}</p>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
};
