"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { useReferenceOptions } from "@/components/hooks/useReferenceOptions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { parseTokens, usePlaceholderLabel } from "@/components/modules/automations/settings/tokens";
import { withStepUpAction } from "@/components/modules/mfa/stepUp/stepUp";
import {
  updateUserAction,
  type UpdateUserActionInput,
} from "@/components/modules/organization/modules/profile/actions/updateUserAction/updateUserAction";
import { isTextField, type TextFieldName } from "@/components/modules/textfields";
import { showActionError } from "@/lib/errors/errorToast";
import type { Task } from "@/models/lifecycle";
import type { ReferenceValueSource } from "@/models/user/fields";
import { PersonMenu } from "./PersonMenu";

/** The fields a list answers, and what the profile's own save calls each. */
const LISTED = {
  jobTitle: { source: "jobs", saves: "jobId" },
  department: { source: "departments", saves: "departmentId" },
  office: { source: "offices", saves: "officeId" },
} as const satisfies Partial<Record<TextFieldName, { source: ReferenceValueSource; saves: keyof UpdateUserActionInput }>>;
type Listed = keyof typeof LISTED;
type Fillable = Listed | "managerName";
const isListed = (name: string): name is Listed => name in LISTED;
const isFillable = (name: string): name is Fillable => isListed(name) || name === "managerName";

/** A list longer than this is searched, not scrolled. */
const SEARCH_FROM = 8;

/** A button's look in the middle of a sentence. */
const GAP =
  "mx-px inline-flex items-center gap-1 rounded-tag bg-accent-subtle px-1.5 align-baseline font-medium text-accent-text outline-none hover:bg-accent-muted focus-visible:ring-2 focus-visible:ring-accent data-[state=open]:ring-2 data-[state=open]:ring-accent disabled:opacity-60";

/**
 * A task's description. The server has put the person's values in; a field left in braces has none. Whoever may set it
 * picks it here, and it is saved on the profile; for anybody else it reads "no office yet".
 */
export const TaskDescription: React.FC<{
  task: Pick<Task, "description" | "emptyFields" | "processId" | "subject">;
  /** After a value was saved. Without it nothing is offered to fill. */
  onFilled?: () => Promise<unknown> | void;
}> = ({ task, onFilled }) => {
  const t = useTranslations("tasks");
  const label = usePlaceholderLabel();
  const text = task.description ?? "";
  // Only a process fills fields in; elsewhere braces are what somebody typed.
  if (!task.processId) return <>{text}</>;
  return (
    <>
      {parseTokens(text).map((piece, i) => {
        if (piece.kind === "text") return <React.Fragment key={i}>{piece.text}</React.Fragment>;
        const name = piece.name;
        if (!isTextField(name)) return <React.Fragment key={i}>{`{${name}}`}</React.Fragment>;
        const empty = task.emptyFields?.find((field) => field.name === name);
        if (empty?.canFill && onFilled && isFillable(name)) {
          return <FillField key={i} name={name} userId={task.subject.id} onFilled={onFilled} />;
        }
        return (
          <span key={i} className="text-tertiary">
            {empty ? t("description.none", { field: name }) : label(name)}
          </span>
        );
      })}
    </>
  );
};

const FillField: React.FC<{ name: Fillable; userId: string; onFilled: () => Promise<unknown> | void }> = ({ name, userId, onFilled }) => {
  const t = useTranslations("tasks");
  const [saving, setSaving] = React.useState(false);

  const save = async (patch: Omit<UpdateUserActionInput, "userId">) => {
    setSaving(true);
    try {
      const res = await withStepUpAction(() => updateUserAction({ userId, ...patch }));
      if (res.status !== ActionStatus.SUCCESS) showActionError(res);
      else await onFilled();
    } finally {
      setSaving(false);
    }
  };

  const trigger = (
    <button type="button" className={GAP} disabled={saving}>
      {t("description.add", { field: name })}
      <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5" />
    </button>
  );
  if (!isListed(name)) return <PersonMenu trigger={trigger} shows={(person) => person.id !== userId} onPick={(person) => void save({ managerId: person.id })} />;
  return <PickFromList source={LISTED[name].source} trigger={trigger} onPick={(id) => void save({ [LISTED[name].saves]: id })} />;
};

const PickFromList: React.FC<{ source: ReferenceValueSource; trigger: React.ReactElement; onPick: (id: string) => void }> = ({
  source, trigger, onPick,
}) => {
  const t = useTranslations("tasks");
  const tCommon = useTranslations("common");
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const { options, isLoading, isError } = useReferenceOptions(source, open);
  const wanted = query.trim().toLocaleLowerCase();
  const shown = wanted ? options.filter((o) => o.label.toLocaleLowerCase().includes(wanted)) : options;
  return (
    <DropdownMenu open={open} onOpenChange={(next) => { setOpen(next); setQuery(""); }}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-72 w-55 overflow-y-auto">
        {options.length > SEARCH_FROM && (
          <div
            className="pb-1"
            // The menu's own typeahead would take the keys; Escape and the arrows stay the menu's.
            onKeyDown={(e) => { if (e.key !== "Escape" && e.key !== "ArrowDown" && e.key !== "Tab") e.stopPropagation(); }}
          >
            <Input autoFocus aria-label={tCommon("actions.search")} placeholder={tCommon("actions.search")} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        )}
        {shown.map((option) => (
          <DropdownMenuItem key={option.id} className="h-9" onSelect={() => onPick(option.id)}>
            <span className="truncate">{option.label}</span>
          </DropdownMenuItem>
        ))}
        {shown.length === 0 && (
          <p role="status" className="px-2 py-2 text-body text-tertiary">
            {isLoading ? tCommon("states.loading") : isError ? t("description.notLoaded") : t("menu.noMatch")}
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
