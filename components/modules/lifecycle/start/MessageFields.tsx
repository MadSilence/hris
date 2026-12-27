"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Label } from "@/components/desact/label";
import { useReferenceOptions } from "@/components/hooks/useReferenceOptions";
import { usePlaceholderLabel } from "@/components/modules/automations/settings/tokens";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import type { PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { PersonMenu } from "@/components/modules/tasks/components/PersonMenu";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import type { StartProcessRequest } from "@/models/lifecycle";
import { displayName } from "@/models/user/personName";

const FIELDS = ["jobTitle", "department", "office", "managerName"] as const;
type Field = (typeof FIELDS)[number];
const SOURCE = { jobTitle: "jobs", department: "departments", office: "offices" } as const;

export type MessageAnswers = { jobTitle?: string; department?: string; office?: string; managerName?: PickedUser };

/** The answers still asked for, as the start sends them; null when there are none. */
export const answersFor = (asked: string[] | undefined, answers: MessageAnswers): StartProcessRequest["profile"] => {
  const wanted = (field: Field) => Boolean(asked?.includes(field) && answers[field]);
  if (!FIELDS.some(wanted)) return null;
  return {
    jobId: wanted("jobTitle") ? answers.jobTitle : null,
    departmentId: wanted("department") ? answers.department : null,
    officeId: wanted("office") ? answers.office : null,
    managerId: wanted("managerName") ? answers.managerName?.id : null,
  };
};

/** The profile fields the welcome message uses and the person lacks. None is required: the message waits for them. */
export const MessageFields: React.FC<{
  personId: string | null;
  fields: string[];
  answers: MessageAnswers;
  onChange: React.Dispatch<React.SetStateAction<MessageAnswers>>;
  /** The window's own field look. */
  fieldClass: string;
}> = ({ personId, fields, answers, onChange, fieldClass }) => {
  const t = useTranslations("lifecycle");
  const label = usePlaceholderLabel();
  const shown = FIELDS.filter((field) => fields.includes(field));
  if (shown.length === 0) return null;
  const manager = answers.managerName;
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-4">
        {shown.map((field) => (
          <div key={field} className="flex min-w-0 flex-col gap-2">
            <Label htmlFor={`start-${field}`}>{label(field)}</Label>
            {field === "managerName" ? (
              <PersonMenu
                wide
                selectedId={manager?.id}
                shows={(person) => person.id !== personId}
                onPick={(person) => onChange((all) => ({ ...all, managerName: person }))}
                trigger={
                  <button id={`start-${field}`} type="button" className={fieldClass}>
                    {manager ? (
                      <span className="flex min-w-0 flex-1 items-center gap-2">
                        <PersonAvatar name={displayName(manager)} avatarUrl={manager.avatarUrl ?? null} size={22} />
                        <span className="truncate text-primary">{displayName(manager)}</span>
                      </span>
                    ) : (
                      <span className="flex-1 text-tertiary">{t("startWindow.pickOne")}</span>
                    )}
                    <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
                  </button>
                }
              />
            ) : (
              <ListField
                id={`start-${field}`}
                source={SOURCE[field]}
                label={label(field)}
                placeholder={t("startWindow.pickOne")}
                value={answers[field] ?? null}
                onChange={(value) => onChange(({ [field]: _, ...rest }) => (value ? { ...rest, [field]: value } : rest))}
              />
            )}
          </div>
        ))}
      </div>
      <p className="text-hint text-tertiary">{t("startWindow.messageUses")}</p>
    </div>
  );
};

const ListField: React.FC<{
  id: string;
  source: (typeof SOURCE)[keyof typeof SOURCE];
  label: string;
  placeholder: string;
  value: string | null;
  onChange: (value: string | null) => void;
}> = ({ id, source, label, ...field }) => {
  const { options } = useReferenceOptions(source);
  return (
    <SearchableSelect id={id} aria-label={label} className="h-11" options={options.map((o) => ({ value: o.id, label: o.label }))} {...field} />
  );
};
