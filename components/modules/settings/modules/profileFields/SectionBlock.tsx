"use client";

import * as React from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Calendar03Icon, Money03Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { SortableRow, type SortableApi } from "@/components/utils/SortableRow";
import { cn } from "@/lib/cn";
import { AddField, type Typing } from "./AddField";
import { canHideSection, isFixedSection, sectionDropId, type DraftField, type DraftSection, type Problem } from "./draft";
import { FieldCard } from "./FieldCard";
import { useFieldLook, type FieldLook } from "./fieldKinds";
import { FieldRow } from "./FieldRow";
import { SectionHeading } from "./SectionHeading";
import { lookHas, SubFieldRows, useSubFieldLook } from "./SubFields";

/** Shown with the payroll fields and set elsewhere: nothing here can change them. */
const usePayrollLooks = (): FieldLook[] => {
  const t = useTranslations("settings.profileFields");
  const look = (name: string, more: Partial<FieldLook> = {}): FieldLook =>
    ({ name, icon: null, text: "", pills: [], many: false, sensitive: false, ...more });
  return [
    look(t("payroll.eligible"), { text: t("sources.salary"), icon: Money03Icon }),
    look(t("payroll.paidAs"), {
      pills: [t("payroll.money"), t("payroll.timeOff"), t("payroll.notPaid")].map((label) => ({ label, color: null })),
    }),
    look(t("payroll.pay"), { text: t("sources.salary"), icon: Money03Icon }),
    look(t("payroll.lastReview"), { text: t("sources.salary"), icon: Calendar03Icon }),
  ];
};

export type SectionBlockProps = {
  section: DraftSection;
  /** What the search asks for; the list then holds only what matches and keeps its order. */
  find: string;
  canEdit: boolean;
  canDelete: boolean;
  editing: boolean;
  openField: string | null;
  fresh: ReadonlySet<string>;
  problems: ReadonlyMap<string, Problem>;
  typing: Typing | null;
  onTyping: (typing: Typing | null) => void;
  onAdd: () => void;
  onEditSection: (editing: boolean) => void;
  onNamed: () => void;
  onOpenField: (key: string | null) => void;
  onChangeSection: (part: Partial<DraftSection>) => void;
  onChangeField: (key: string, part: Partial<DraftField>) => void;
  onDuplicate: (field: DraftField) => void;
  onDeleteField: (field: DraftField) => void;
  onDeleteSection: () => void;
};

/** What is set elsewhere is found by its name alone. */
const named = (look: FieldLook, find: string) => look.name.toLowerCase().includes(find.toLowerCase());

const foundUnder = (look: FieldLook | null, find: string) => look !== null && named(look, find);

/** A section found by its own name is shown whole. */
const sectionNamed = (section: DraftSection, find: string) => section.name.toLowerCase().includes(find.toLowerCase());

/** Whether the search finds the section, or a field in it: by its name, its kind or one of its options. */
export const useFieldMatch = () => {
  const { look, under } = useFieldLook();
  const payroll = usePayrollLooks();
  const subLook = useSubFieldLook();
  const matches = (field: DraftField, find: string) =>
    lookHas(look(field), find) ||
    foundUnder(under(field), find) ||
    (field.systemKey === "EMERGENCY_CONTACTS" && field.subFields.some((one) => lookHas(subLook(one), find)));
  return (section: DraftSection, find: string): boolean =>
    !find ||
    sectionNamed(section, find) ||
    section.fields.some((field) => matches(field, find)) ||
    (section.systemKey === "PAYROLL" && payroll.some((one) => named(one, find)));
};

export const SectionBlock: React.FC<SectionBlockProps> = ({
  section, find: word, canEdit, canDelete, editing, openField, fresh, problems, typing,
  onTyping, onAdd, onEditSection, onNamed, onOpenField, onChangeSection, onChangeField, onDuplicate, onDeleteField, onDeleteSection,
}) => {
  const t = useTranslations("settings.profileFields");
  const id = React.useId();
  const find = sectionNamed(section, word) ? "" : word;
  const { look, under } = useFieldLook();
  const payroll = usePayrollLooks();
  const fixed = isFixedSection(section);
  const still = fixed || section.hidden;
  const drop = useDroppable({ id: sectionDropId(section.key), disabled: still || Boolean(find) || !canEdit });

  const contacts = section.systemKey === "EMERGENCY" ? section.fields.find((field) => field.systemKey === "EMERGENCY_CONTACTS") : undefined;
  const shown = section.fields.filter((field) => {
    return field !== contacts && (!find || lookHas(look(field), find) || foundUnder(under(field), find));
  });
  const staticRows = section.systemKey === "PAYROLL" ? payroll.filter((one) => !find || named(one, find)) : [];
  const isNewEmpty = editing && !section.id && section.fields.length === 0;

  const canOpen = (field: DraftField) => canEdit && !section.hidden && (!fixed || field.systemKey === "SKILLS");
  const line = (field: DraftField, sortable?: SortableApi) =>
    openField === field.key ? (
      <FieldCard
        field={field}
        sectionSensitive={section.sensitive}
        sortable={sortable}
        problem={problems.get(field.key)}
        onChange={(part) => onChangeField(field.key, part)}
        onDuplicate={() => onDuplicate(field)}
        onDelete={field.id && !canDelete ? undefined : () => onDeleteField(field)}
        onClose={() => onOpenField(null)}
      />
    ) : (
      <FieldRow
        look={look(field)}
        required={field.required}
        hidden={field.hidden}
        system={field.builtIn && field.systemKey !== "EMPLOYEE_ID"}
        fresh={fresh.has(field.key)}
        find={find}
        sortable={sortable}
        onOpen={canOpen(field) ? () => onOpenField(field.key) : undefined}
      />
    );

  const row = (field: DraftField, sortable?: SortableApi) => {
    const below = under(field);
    if (!below) return line(field, sortable);
    // Dragged as one: the two always stand together on a profile.
    return (
      <div ref={sortable?.setNodeRef} style={sortable?.style}>
        {(!find || lookHas(look(field), find)) && line(field, sortable && { ...sortable, setNodeRef: () => undefined, style: {} })}
        {(!find || named(below, find)) && <FieldRow look={below} system hidden={field.hidden} find={find} />}
      </div>
    );
  };

  const divider = (index: number) =>
    index > 0 && shown[index].block !== shown[index - 1].block && <div aria-hidden className="my-1.5 h-px bg-divider" />;

  return (
    <section
      ref={drop.setNodeRef}
      aria-labelledby={id}
      data-section={section.key}
      className="grid gap-x-10 gap-y-4 border-t border-divider px-[34px] py-6 @min-[860px]/page:grid-cols-[230px_minmax(0,1fr)]"
    >
      <SectionHeading
        id={id}
        section={section}
        editing={editing}
        canEdit={canEdit}
        problem={problems.get(section.key)}
        onEdit={() => onEditSection(true)}
        onChange={onChangeSection}
        onDone={section.fields.length === 0 ? onNamed : () => onEditSection(false)}
        onHide={canHideSection(section) ? (hidden) => {
          onChangeSection({ hidden });
          if (hidden) onEditSection(false);
        } : undefined}
        onDelete={section.systemKey === null && (!section.id || canDelete) ? onDeleteSection : undefined}
      />
      <div className={cn("flex min-w-0 flex-col", section.hidden && "opacity-50")}>
        {staticRows.map((one) => <FieldRow key={one.name} look={one} system find={find} />)}
        {staticRows.length > 0 && shown.length > 0 && <div aria-hidden className="my-1.5 h-px bg-divider" />}
        {contacts && (
          <SubFieldRows
            fields={contacts.subFields}
            find={find}
            canEdit={canEdit && !section.hidden}
            error={problems.has(contacts.key) ? t(`problems.${problems.get(contacts.key)!}`) : null}
            onChange={(subFields) => onChangeField(contacts.key, { subFields })}
          />
        )}
        {still || find || !canEdit ? (
          shown.map((field, index) => <React.Fragment key={field.key}>{divider(index)}{row(field)}</React.Fragment>)
        ) : (
          <SortableContext items={shown.map((field) => field.key)} strategy={verticalListSortingStrategy}>
            {shown.map((field, index) => (
              <React.Fragment key={field.key}>
                {divider(index)}
                <SortableRow id={field.key}>{(sortable) => row(field, sortable)}</SortableRow>
              </React.Fragment>
            ))}
          </SortableContext>
        )}
        {contacts && !find && <Note>{t("notes.contacts")}</Note>}
        {section.systemKey === "PUBLIC_PROFILE" && canEdit && !find && <Note>{t("notes.publicProfile")}</Note>}
        {section.systemKey === "ACCOUNT" && !find && <Note>{t("notes.account")}</Note>}
        {!still && !find && canEdit && !isNewEmpty && (
          <AddField section={section.key} typing={typing} onTyping={onTyping} onAdd={onAdd} />
        )}
      </div>
    </section>
  );
};

const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="pt-2 pb-1 text-label font-normal text-secondary">{children}</p>
);
