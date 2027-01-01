"use client";

import * as React from "react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { AttributeType } from "@/models/attribute";
import { OBJECT_SUBFIELD_TYPES } from "@/models/attribute/objectFields";
import { AddLink } from "./AddLink";
import { newOption, newSubField, wrongSubField, type DraftSubField } from "./draft";
import { TYPE_ICONS, useFieldLook, type FieldLook } from "./fieldKinds";
import { FieldRow } from "./FieldRow";
import { OpenCard } from "./OpenCard";
import { OptionsEditor } from "./OptionsEditor";
import { DragHandle, SortableList } from "@/components/ui/SortableList";
import { TypePicker } from "./TypePicker";

/** Another kind for a field of the group that is not saved yet. */
const retyped = (type: AttributeType): Partial<DraftSubField> => ({
  type,
  options: type === AttributeType.SELECT ? [newOption()] : [],
});

/** Removes a field of the group: one with people's answers under it only once they say so. */
const useRemoval = (fields: DraftSubField[], onChange: (fields: DraftSubField[]) => void) => {
  const t = useTranslations("settings.profileFields.delete");
  const tCommon = useTranslations("common");
  const [asked, setAsked] = React.useState<DraftSubField | null>(null);
  const remove = (key: string) => onChange(fields.filter((one) => one.key !== key));
  return {
    onRemove: (field: DraftSubField) => (field.storedAs ? setAsked(field) : remove(field.key)),
    question: asked && (
      <ConfirmActionModal
        isOpen
        destructive
        title={t("title", { name: asked.name })}
        description={t("part")}
        confirmLabel={tCommon("actions.delete")}
        onConfirmAction={() => {
          remove(asked.key);
          setAsked(null);
        }}
        onCancelAction={() => setAsked(null)}
      />
    ),
  };
};

type SubFieldsProps = {
  fields: DraftSubField[];
  onChange: (fields: DraftSubField[]) => void;
};

/** What a group of fields holds, inside the group's own card. */
export const SubFieldsEditor: React.FC<SubFieldsProps & { invalid?: boolean }> = ({ fields, onChange, invalid }) => {
  const t = useTranslations("settings.profileFields");
  const [added, setAdded] = React.useState<string | null>(null);
  const { onRemove, question } = useRemoval(fields, onChange);
  const change = (key: string, part: Partial<DraftSubField>) =>
    onChange(fields.map((field) => (field.key === key ? { ...field, ...part } : field)));
  const add = () => {
    const field = newSubField();
    setAdded(field.key);
    onChange([...fields, field]);
  };
  return (
    <div className="flex max-w-[570px] flex-col gap-2">
      <div className="flex flex-col">
        <span className="text-label text-secondary">{t("groupTitle")}</span>
        <span className="text-label font-normal text-tertiary">{t("groupHint")}</span>
      </div>
      <SortableList items={fields} nameOf={(field) => field.name} onChange={onChange}>
        {(field, sortable, index) => {
          const name = field.name || t("fieldNumber", { number: index + 1 });
          return (
            <div ref={sortable.setNodeRef} style={sortable.style} className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <DragHandle sortable={sortable} name={name} />
                <Input
                  value={field.name}
                  maxLength={120}
                  autoFocus={field.key === added}
                  aria-label={t("fieldNumber", { number: index + 1 })}
                  aria-invalid={(invalid && !field.name.trim()) || undefined}
                  onChange={(event) => change(field.key, { name: event.target.value })}
                  className="min-w-0 flex-1"
                />
                <TypePicker
                  value={field.type}
                  types={OBJECT_SUBFIELD_TYPES}
                  label={name}
                  // A saved field's records were written as its kind.
                  disabled={Boolean(field.storedAs)}
                  onChange={(type) => change(field.key, retyped(type))}
                  className="w-[223px] shrink-0"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={fields.length === 1}
                  aria-label={t("removeNamed", { name })}
                  onClick={() => onRemove(field)}
                >
                  <Icon icon={Delete02Icon} className="size-[18px]" />
                </Button>
              </div>
              {field.type === AttributeType.SELECT && (
                <div className="pl-[26px]">
                  <OptionsEditor colors={false} invalid={invalid} options={field.options} onChange={(options) => change(field.key, { options })} />
                </div>
              )}
            </div>
          );
        }}
      </SortableList>
      <AddLink label={t("addToGroup")} onClick={add} />
      {question}
    </div>
  );
};

export const useSubFieldLook = () => {
  const tCommon = useTranslations("common");
  const { typeName } = useFieldLook();
  return (field: DraftSubField): FieldLook => ({
    name: field.name,
    icon: TYPE_ICONS[field.type],
    text: typeName(field.type),
    pills: [...field.options.map((option) => option.value).filter((word) => word.trim()), ...(field.ownWords ? [tCommon("values.other")] : [])]
      .map((label) => ({ label, color: null })),
    many: false,
    sensitive: false,
  });
};

/** Whether the search word is in the field's name, its kind or one of its options. */
export const lookHas = (look: FieldLook, find: string): boolean =>
  [look.name, look.text, ...look.pills.map((pill) => pill.label)].some((text) => text.toLowerCase().includes(find.toLowerCase()));

/** The group that is a whole section — emergency contacts: its fields stand as the section's own. */
export const SubFieldRows: React.FC<SubFieldsProps & { find?: string; canEdit: boolean; error?: string | null }> = ({
  fields,
  onChange,
  find = "",
  canEdit,
  error,
}) => {
  const t = useTranslations("settings.profileFields");
  const [open, setOpen] = React.useState<string | null>(null);
  const { onRemove, question } = useRemoval(fields, onChange);
  // Only the opened field can say what is wrong with it, so a refused save opens the one it stands on.
  const wrong = error ? wrongSubField(fields) : null;
  React.useEffect(() => {
    if (wrong) setOpen(wrong);
  }, [wrong]);
  const change = (key: string, part: Partial<DraftSubField>) =>
    onChange(fields.map((field) => (field.key === key ? { ...field, ...part } : field)));
  const lookOf = useSubFieldLook();
  const found = fields.filter((field) => lookHas(lookOf(field), find));
  const row = (field: DraftSubField, sortable?: React.ComponentProps<typeof FieldRow>["sortable"]) =>
    open === field.key ? (
      <OpenCard
        look={lookOf(field)}
        sortable={sortable}
        type={field.type}
        types={OBJECT_SUBFIELD_TYPES}
        onName={field.builtIn ? undefined : (name) => change(field.key, { name })}
        onType={field.storedAs ? undefined : (type) => change(field.key, retyped(type))}
        note={field.builtIn ? t("notes.contactField") : undefined}
        error={field.key === wrong ? error : null}
        required={field.required}
        onRequired={(required) => change(field.key, { required })}
        onClose={() => setOpen(null)}
        actions={!field.builtIn && <DeleteButton onClick={() => onRemove(field)} />}
      >
        {field.type === AttributeType.SELECT && (
          <OptionsEditor colors={false} invalid={field.key === wrong} options={field.options} onChange={(options) => change(field.key, { options })} />
        )}
        {field.ownWords && <span className="text-label font-normal text-tertiary">{t("notes.ownWords")}</span>}
      </OpenCard>
    ) : (
      <FieldRow
        look={lookOf(field)}
        required={field.required}
        system={field.builtIn}
        find={find}
        sortable={sortable}
        onOpen={canEdit ? () => setOpen(field.key) : undefined}
      />
    );
  if (!canEdit || find) {
    return (
      <>
        {(found.length > 0 ? found : fields).map((field) => <React.Fragment key={field.key}>{row(field)}</React.Fragment>)}
        {question}
      </>
    );
  }
  return (
    <>
      <SortableList items={fields} nameOf={(field) => field.name} onChange={onChange}>{(field, sortable) => row(field, sortable)}</SortableList>
      <div className="flex min-h-11 items-center">
        <AddLink
          label={t("addToGroup")}
          onClick={() => {
            const field = newSubField();
            onChange([...fields, field]);
            setOpen(field.key);
          }}
        />
      </div>
      {question}
    </>
  );
};

/** An icon at the foot of an opened field, named when pointed at. */
export const FootAction: React.FC<{
  icon: React.ComponentProps<typeof Icon>["icon"];
  label: string;
  pressed?: boolean;
  onClick: () => void;
}> = ({ icon, label, pressed, onClick }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button type="button" variant="ghost" size="icon-sm" aria-label={label} aria-pressed={pressed} onClick={onClick} className={pressed ? "bg-mist" : undefined}>
        <Icon icon={icon} className="size-[18px]" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

const DeleteButton: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const tCommon = useTranslations("common");
  return <FootAction icon={Delete02Icon} label={tCommon("actions.delete")} onClick={onClick} />;
};
