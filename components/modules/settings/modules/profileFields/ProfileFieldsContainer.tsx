"use client";

import * as React from "react";
import { closestCenter, DndContext } from "@dnd-kit/core";
import { Cancel01Icon, LayoutTemplateIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { NoResults } from "@/components/feedback/EmptyState";
import { useSavedElsewhere } from "@/components/hooks/useSavedElsewhere";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { SavedElsewhere, SettingsLoadError, SettingsPage, SettingsSaveRow, SettingsSheet } from "@/components/ui/SettingsSheet";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { FloatingSaveBar } from "@/components/ui/FloatingSaveBar";
import { saveRefusal } from "@/lib/errors/savedElsewhere";
import { showSuccess } from "@/lib/errors/errorToast";
import { canAccess } from "@/models/access";
import type { ProfileFields } from "@/models/attribute/profileFields";
import { typingType, type Typing } from "./AddField";
import { DeleteFieldDialog, DeleteSectionDialog } from "./DeleteDialogs";
import {
  addFields, addSection, changeCount, changeField, changeSection, draftOf, duplicateField, fieldsGoneWith, freeName, moveField, moveOnto,
  namesOf, newField, newKey, problemsOf, removeField, removeSection, requestOf, sectionDropId, takesOptions,
  type Draft, type DraftField, type DraftSection, type Problem,
} from "./draft";
import { useProfileFields, useSaveProfileFields } from "./hooks/useProfileFields";
import { SectionBlock, useFieldMatch } from "./SectionBlock";
import { useDragSensors, useDragWords } from "./SortableList";
import { useFieldLook } from "./fieldKinds";
import { TemplatesDialog } from "./templates/TemplatesDialog";

/** How long what was just added stays tinted: as long as its toast. */
const FRESH_MS = 5000;
const SHEET = "max-w-[1060px]";
/** Room under the card for the floating bar, so it never covers the last row. */
const BAR_ROOM = "mb-24";

export default function ProfileFieldsContainer() {
  const t = useTranslations("settings.profileFields");
  const page = useProfileFields();
  if (page.isError && !page.data) return <SettingsLoadError error={page.error} onRetry={() => void page.refetch()} />;
  if (!page.data) return <SettingsPage title={t("title")}><Skeleton /></SettingsPage>;
  return <ProfileFieldsPage page={page.data} />;
}

const ProfileFieldsPage: React.FC<{ page: ProfileFields }> = ({ page }) => {
  const t = useTranslations("settings.profileFields");
  const tCommon = useTranslations("common");
  const { access } = useAccess();
  const canEdit = canAccess({ access, resource: "PEOPLE.ATTRIBUTES", action: "EDIT" });
  const canDelete = canAccess({ access, resource: "PEOPLE.ATTRIBUTES", action: "MANAGE" });
  const save = useSaveProfileFields();
  const sensors = useDragSensors();
  const matches = useFieldMatch();
  const { look } = useFieldLook();

  const loaded = React.useMemo(() => draftOf(page), [page]);
  // What it is compared with is kept beside it: a refetch must not put a colleague's version under an older draft.
  const [work, setWork] = React.useState<{ draft: Draft; stored: Draft } | null>(null);
  const { draft, stored } = work ?? { draft: loaded, stored: loaded };
  const elsewhere = useSavedElsewhere(draft.version, loaded.version, () =>
    setWork((before) => before && { draft: moveOnto(loaded, before.stored, before.draft), stored: loaded }));
  const [typing, setTyping] = React.useState<Typing | null>(null);
  const [openField, setOpenField] = React.useState<string | null>(null);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [find, setFind] = React.useState("");
  const clearOnEscape = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") setFind("");
  };
  const [tried, setTried] = React.useState(false);
  const [fresh, setFresh] = React.useState<ReadonlySet<string>>(new Set());
  const [templates, setTemplates] = React.useState(false);
  const [deleting, setDeleting] = React.useState<{ field: DraftField } | { section: DraftSection } | null>(null);

  /** A name typed and not entered yet is a field already: Save takes it with the rest. */
  const typed = typing?.name.trim() ? typing : null;
  const changes = (work ? changeCount(draft, stored) : 0) + (typed ? 1 : 0);
  const dirty = changes > 0;
  const guard = useUnsavedChangesGuard(dirty);
  const problems = React.useMemo(() => problemsOf(draft), [draft]);
  const word = find.trim();
  const shown = draft.sections.filter((section) => matches(section, word));

  const dragWords = useDragWords((key) => {
    const field = draft.sections.flatMap((section) => section.fields).find((one) => one.key === key);
    return field ? look(field).name : draft.sections.find((section) => sectionDropId(section.key) === key)?.name;
  });

  React.useEffect(() => {
    if (fresh.size === 0) return;
    const timer = setTimeout(() => setFresh(new Set()), FRESH_MS);
    return () => clearTimeout(timer);
  }, [fresh]);

  const change = (next: (draft: Draft) => Draft) => {
    save.reset();
    setWork((before) => {
      const base = before ?? { draft: loaded, stored: loaded };
      const after = next(base.draft);
      // Everything put back by hand: the page follows what is stored again.
      return changeCount(after, base.stored) === 0 ? null : { ...base, draft: after };
    });
  };
  const cancel = () => {
    save.reset();
    elsewhere.clear();
    setWork(null);
    setTyping(null);
    setOpenField(null);
    setEditing(null);
    setTried(false);
  };

  const addTyped = () => {
    if (!typed) return;
    const type = typingType(typed);
    const field = newField(typed.name.trim(), type);
    change((now) => addFields(now, typed.section, [field]));
    setFresh((before) => new Set(before).add(field.key));
    setTyping({ section: typed.section, name: "", type: null });
    // A choice without options, or a group without fields, says nothing yet: its card opens to be filled in.
    if (takesOptions(type) || field.subFields.length > 0) {
      setTyping(null);
      setOpenField(field.key);
    }
  };

  const startSection = () => {
    const key = newKey();
    setFind("");
    setOpenField(null);
    setTyping(null);
    change((now) => addSection(now, { key, name: "" }));
    setEditing(key);
  };

  /** A template's fields under names nobody has yet. */
  const named = (fields: DraftField[], taken: string[], section: string): DraftField[] =>
    fields.map((field) => {
      const name = freeName(taken, field.name, (attempt) =>
        attempt === 1 ? t("nameIn", { name: field.name, section }) : t("nameNumbered", { name: field.name, number: attempt }));
      taken.push(name);
      return { ...field, name };
    });

  const addTemplateSection = (section: { name: string; icon: string; sensitive: boolean; fields: DraftField[] }) => {
    const name = freeName(draft.sections.map((one) => one.name), section.name, (attempt) =>
      t("nameNumbered", { name: section.name, number: attempt + 1 }));
    const fields = named(section.fields, namesOf(draft), name);
    change((now) => addSection(now, { ...section, name, fields }));
    setFresh(new Set(fields.map((field) => field.key)));
    setTemplates(false);
    setFind("");
    showSuccess(t("added.section", { name, count: fields.length }));
  };
  const addTemplateFields = (places: Map<string, DraftField[]>) => {
    const taken = namesOf(draft);
    const ready = [...places].map(([key, fields]) =>
      [key, named(fields, taken, draft.sections.find((one) => one.key === key)?.name ?? "")] as const);
    const all = ready.flatMap(([, fields]) => fields);
    change((now) => ready.reduce((next, [key, fields]) => addFields(next, key, fields), now));
    setFresh(new Set(all.map((field) => field.key)));
    setTemplates(false);
    setFind("");
    showSuccess(t("added.fields", { count: all.length }));
  };

  const dropField = (field: DraftField) => {
    change((now) => removeField(now, field.key));
    setOpenField(null);
    setDeleting(null);
  };
  const dropSection = (section: DraftSection) => {
    change((now) => removeSection(now, stored, section.key));
    if (typing?.section === section.key) setTyping(null);
    setEditing(null);
    setDeleting(null);
  };

  const submit = async (): Promise<boolean> => {
    if (!dirty) return true;
    setTried(true);
    const whole = typed ? addFields(draft, typed.section, [newField(typed.name.trim(), typingType(typed))]) : draft;
    if (typed) {
      change(() => whole);
      setTyping(null);
    }
    const wrong = problemsOf(whole);
    if (wrong.size > 0) {
      const first = [...wrong.keys()][0];
      setFind("");
      if (whole.sections.some((section) => section.key === first)) setEditing(first);
      else setOpenField(first);
      return false;
    }
    try {
      await save.mutateAsync(requestOf(whole, stored));
      cancel();
      showSuccess(tCommon("states.changesSaved"));
      return true;
    } catch (refusal) {
      elsewhere.refused(refusal);
      return false;
    }
  };

  const error = saveRefusal(save.error) ?? (tried && problems.size > 0 ? t("fixFirst", { count: problems.size }) : null);
  const shownProblems = tried ? problems : NO_PROBLEMS;

  return (
    <>
      <SettingsPage
        title={t("title")}
        action={canEdit && (
          <>
            <Button type="button" variant="secondary" disabled={save.isPending} onClick={() => setTemplates(true)}>
              <Icon icon={LayoutTemplateIcon} className="size-[18px]" />
              {t("templates.title")}
            </Button>
            <Button type="button" glyph="add" disabled={save.isPending} onClick={startSection}>{t("addSection")}</Button>
          </>
        )}
      >
        {dirty && elsewhere.shown && <SavedElsewhere className={SHEET} />}
        <SettingsSheet inert={save.isPending} className={`${SHEET} pb-3 ${dirty ? BAR_ROOM : ""}`}>
          <div className="flex h-16 items-center gap-3.5 px-[34px]">
            <Icon icon={Search01Icon} size="md" className="shrink-0 text-tertiary" />
            <input
              value={find}
              inputMode="search"
              placeholder={t("find")}
              aria-label={t("find")}
              onChange={(event) => setFind(event.target.value)}
              onKeyDown={clearOnEscape}
              className="h-full min-w-0 flex-1 bg-transparent text-record text-primary outline-none placeholder:text-tertiary focus-visible:outline-none"
            />
            {find && (
              <Button type="button" variant="ghost" size="icon-sm" aria-label={tCommon("actions.clear")} onClick={() => setFind("")}>
                <Icon icon={Cancel01Icon} size="sm" />
              </Button>
            )}
          </div>
          <DndContext
            accessibility={dragWords}
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={({ active, over }) => {
              if (over && active.id !== over.id) change((now) => moveField(now, String(active.id), String(over.id)));
            }}
          >
            {shown.map((section) => (
              <SectionBlock
                key={section.key}
                section={section}
                find={word}
                canEdit={canEdit}
                canDelete={canDelete}
                editing={editing === section.key}
                openField={openField}
                fresh={fresh}
                problems={shownProblems}
                typing={typing}
                onTyping={(next) => {
                  setTyping(next);
                  if (next) setOpenField(null);
                }}
                onAdd={addTyped}
                onEditSection={(on) => setEditing(on ? section.key : null)}
                onNamed={() => {
                  setEditing(null);
                  setTyping({ section: section.key, name: "", type: null });
                }}
                onOpenField={(key) => {
                  setOpenField(key);
                  setTyping(null);
                }}
                onChangeSection={(part) => change((now) => changeSection(now, section.key, part))}
                onChangeField={(key, part) => change((now) => changeField(now, key, part))}
                onDuplicate={(field) => {
                  const copy = duplicateField(draft, field.key, freeName(namesOf(draft), t("copyOf", { name: field.name }), (attempt) =>
                    t("nameNumbered", { name: t("copyOf", { name: field.name }), number: attempt + 1 })));
                  change(() => copy.draft);
                  setOpenField(copy.key);
                }}
                onDeleteField={(field) => (field.id ? setDeleting({ field }) : dropField(field))}
                onDeleteSection={() => (section.id ? setDeleting({ section }) : dropSection(section))}
              />
            ))}
          </DndContext>
          {shown.length === 0 && (
            <div className="flex min-h-[420px] border-t border-divider">
              <NoResults variant="panel" title={t("notFound", { word })} hint={t("notFoundHint")} />
            </div>
          )}
          {canEdit && !dirty && !word && (
            <SettingsSaveRow dirty={false} saving={save.isPending} onSave={() => void submit()} />
          )}
        </SettingsSheet>
        {dirty && (
          <FloatingSaveBar
            label={t("title")}
            changeCount={changes}
            isSaving={save.isPending}
            error={error}
            onCancel={cancel}
            onSave={() => void submit()}
          />
        )}
      </SettingsPage>
      {templates && (
        <TemplatesDialog
          sections={draft.sections}
          onClose={() => setTemplates(false)}
          onAddSection={addTemplateSection}
          onAddFields={addTemplateFields}
        />
      )}
      {deleting && "field" in deleting && (
        <DeleteFieldDialog
          attributeId={deleting.field.id!.slice("attr:".length)}
          name={deleting.field.name}
          onDelete={() => dropField(deleting.field)}
          onClose={() => setDeleting(null)}
        />
      )}
      {deleting && "section" in deleting && (
        <DeleteSectionDialog
          sectionId={deleting.section.id!}
          name={deleting.section.name}
          fields={fieldsGoneWith(draft, stored, deleting.section.key)}
          onDelete={() => dropSection(deleting.section)}
          onClose={() => setDeleting(null)}
        />
      )}
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={submit}
        changes={changes}
      />
    </>
  );
};

const NO_PROBLEMS: ReadonlyMap<string, Problem> = new Map();

const Skeleton: React.FC = () => {
  const tCommon = useTranslations("common");
  return (
    <SettingsSheet role="status" aria-label={tCommon("states.loadingShort")} className={SHEET}>
      <div className="flex h-16 items-center px-[34px]"><span className="shimmer h-[18px] w-40 rounded-control bg-mist" /></div>
      {[8, 6, 4].map((rows, section) => (
        <div key={section} className="grid gap-x-10 gap-y-4 border-t border-divider px-[34px] py-6 @min-[860px]/page:grid-cols-[230px_minmax(0,1fr)]">
          <div className="flex h-10 items-center gap-3">
            <span className="shimmer size-10 rounded-pill bg-mist" />
            <span className="shimmer h-[18px] w-32 rounded-control bg-mist" />
          </div>
          <div className="flex flex-col">
            {Array.from({ length: rows }, (_, row) => (
              <div key={row} className="flex h-11 items-center gap-4">
                <span className="w-[200px]"><span className="shimmer block h-4 w-32 rounded-control bg-mist" /></span>
                <span className="shimmer h-4 w-24 rounded-control bg-mist" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </SettingsSheet>
  );
};
