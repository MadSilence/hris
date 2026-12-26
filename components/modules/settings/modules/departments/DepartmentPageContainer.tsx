"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Add01Icon, Building03Icon, HierarchySquare01Icon } from "@hugeicons/core-free-icons";
import { AssignPeopleModal } from "@/components/audience/assignment/AssignPeopleModal";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { useDepartmentTree } from "@/components/modules/settings/modules/departments/hooks/useDepartmentTree/useDepartmentTree";
import { useUpdateDepartment } from "@/components/modules/settings/modules/departments/hooks/useUpdateDepartment/useUpdateDepartment";
import { DEPARTMENTS_QUERY_KEY } from "@/components/modules/settings/modules/departments/utils/departmentQueryKeys";
import { usePlaceDraft } from "@/components/modules/settings/modules/places";
import { ArchivedPill } from "@/components/modules/settings/shared/ArchivedItems";
import {
  SettingsField,
  SettingsLoadError,
  SettingsPage,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
  SettingsSheetSkeleton,
  SettingsTable,
  SettingsTableSection,
  SettingsTabs,
  SettingsValue,
} from "@/components/modules/settings/shared/SettingsSheet";
import { UnitActions } from "@/components/modules/settings/shared/UnitActions";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { useUrlState } from "@/components/utils/useUrlState";
import { messageForError } from "@/lib/errors/errorMessages";
import { canAccess } from "@/models/access";
import type { DepartmentTreeNode } from "@/models/departments";
import { displayName } from "@/models/user/personName";
import { AddDepartmentDialog } from "./AddDepartmentDialog";
import { DepartmentPeople } from "./DepartmentPeople";
import {
  DepartmentPicker,
  DepartmentRow,
  DEPARTMENTS_HREF,
  flatten,
  liveTree,
  treeRows,
  useDepartmentColumns,
  wayTo,
} from "./tree";

const valuesOf = (department: DepartmentTreeNode) => ({
  name: department.name,
  lead: department.lead as PickedUser | null,
  parentId: department.parentId,
});

export default function DepartmentPageContainer({ departmentId }: { departmentId: string }) {
  const t = useTranslations("structure.departments");
  const tPlaces = useTranslations("structure.places");
  const tree = useDepartmentTree(true);

  if (tree.isError && !tree.data) return <SettingsLoadError error={tree.error} onRetry={() => void tree.refetch()} />;
  const steps = [{ label: t("page.title"), href: DEPARTMENTS_HREF }];
  if (!tree.data) {
    return <SettingsPage title="" steps={steps}><SettingsSheetSkeleton sections={[3, 1]} /></SettingsPage>;
  }
  const way = wayTo(tree.data, departmentId);
  const department = way.at(-1);
  if (!department) {
    return (
      <SettingsPage title={t("page.notFound")} steps={steps}>
        <EmptyState scene="team-and-org" title={t("page.notFound")} description={tPlaces("notFoundText")} />
      </SettingsPage>
    );
  }
  return (
    <DepartmentPage
      key={department.id}
      tree={tree.data}
      department={department}
      steps={[...steps, ...way.slice(0, -1).map((one) => ({ label: one.name, href: `${DEPARTMENTS_HREF}/${one.id}` }))]}
    />
  );
}

const DepartmentPage: React.FC<{
  tree: DepartmentTreeNode[];
  department: DepartmentTreeNode;
  steps: { label: string; href: string }[];
}> = ({ tree, department, steps }) => {
  const t = useTranslations("structure.departments");
  const tPlaces = useTranslations("structure.places");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const id = React.useId();
  const { access } = useAccess();
  const { params } = useUrlState();
  const columns = useDepartmentColumns();
  const update = useUpdateDepartment();
  const archived = department.status === "ARCHIVED";
  const canEdit = canAccess({ access, resource: "ORG.DEPARTMENT", action: "EDIT" }) && !archived;
  const canPlace = canEdit || (canAccess({ access, resource: "PEOPLE.PROFILE", action: "EDIT" }) && !archived);
  const tab = params.get("tab") === "people" ? "people" : "details";
  const page = `${DEPARTMENTS_HREF}/${department.id}`;

  const draft = usePlaceDraft(valuesOf(department), department.version);
  const { values, change } = draft;
  const guard = useUnsavedChangesGuard(draft.dirty);
  const [tried, setTried] = React.useState(false);
  const [assigning, setAssigning] = React.useState(false);
  const [addingInside, setAddingInside] = React.useState(false);
  const [open, setOpen] = React.useState<ReadonlySet<string>>(new Set());
  const nameError = tried && !values.name.trim() ? tShared("nameRequired") : null;

  const live = React.useMemo(() => liveTree(tree), [tree]);
  const parents = React.useMemo(() => liveTree(tree, department.id), [tree, department.id]);
  const inside = liveTree(department.children);

  const save = async (): Promise<boolean> => {
    setTried(true);
    if (!values.name.trim()) return false;
    if (!draft.dirty) return true;
    try {
      await update.mutateAsync({
        id: department.id,
        name: values.name.trim(),
        // Sent only when changed: somebody who has not started reads as no lead here, and a rename must not drop them.
        ...(values.lead?.id !== department.lead?.id && { leadId: values.lead?.id ?? null }),
        ...(values.parentId !== department.parentId && { parentId: values.parentId }),
        version: draft.version,
      });
      draft.clear();
      setTried(false);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <>
      <SettingsPage
        title={department.name}
        steps={steps}
        under={archived && <ArchivedPill item={department} />}
        tabs={
          <SettingsTabs
            label={department.name}
            current={tab}
            tabs={[
              { id: "details", label: tPlaces("details"), href: page },
              { id: "people", label: tPlaces("people"), href: `${page}?tab=people`, count: department.totalPeople },
            ]}
          />
        }
        action={
          <>
            <UnitActions
              kind="departments"
              unit={department}
              all={flatten(tree)}
              exported={{
                id: department.id,
                name: department.name,
                depth: 0,
                directSubNodes: inside.length,
                memberCount: department.memberCount,
                totalPeople: department.totalPeople,
              }}
              listHref={DEPARTMENTS_HREF}
            />
            {canPlace && <Button type="button" onClick={() => setAssigning(true)}>{t("addPeople")}</Button>}
          </>
        }
      >
        {tab === "people" ? (
          <DepartmentPeople id={department.id} />
        ) : (
          <SettingsSheet>
            <SettingsSection icon={Building03Icon} title={tPlaces("general")}>
              {canEdit ? (
                <>
                  <SettingsField label={tCommon("fields.name")} htmlFor={`${id}-name`} error={nameError}>
                    <Input
                      id={`${id}-name`}
                      value={values.name}
                      maxLength={255}
                      onChange={(event) => change({ name: event.target.value })}
                      aria-invalid={Boolean(nameError) || undefined}
                      disabled={update.isPending}
                    />
                  </SettingsField>
                  <SettingsField label={t("lead")} htmlFor={`${id}-lead`}>
                    <UserPickerField
                      id={`${id}-lead`}
                      value={values.lead}
                      placeholder={t("noLead")}
                      onChange={(lead) => change({ lead })}
                      disabled={update.isPending}
                    />
                  </SettingsField>
                  <SettingsField label={t("labels.parent")} htmlFor={`${id}-parent`}>
                    <DepartmentPicker
                      id={`${id}-parent`}
                      tree={parents}
                      value={values.parentId}
                      onChange={(parentId) => change({ parentId })}
                      disabled={update.isPending}
                    />
                  </SettingsField>
                </>
              ) : (
                <>
                  <SettingsValue label={tCommon("fields.name")} value={department.name} />
                  <SettingsValue label={t("lead")} value={department.lead ? displayName(department.lead) : t("noLead")} />
                  <SettingsValue
                    label={t("labels.parent")}
                    value={steps.slice(1).map((step) => step.label).join(" › ") || t("picker.none")}
                  />
                </>
              )}
            </SettingsSection>

            {(canEdit || inside.length > 0) && (
              <SettingsTableSection icon={HierarchySquare01Icon} title={t("insideTitle")}>
                {inside.length > 0 && (
                  <SettingsTable label={t("insideTitle")} columns={columns} nested>
                    {treeRows(inside, open).map((row) => (
                      <DepartmentRow
                        key={row.node.id}
                        row={row}
                        nested
                        onToggle={(one) =>
                          setOpen((before) => {
                            const next = new Set(before);
                            if (!next.delete(one)) next.add(one);
                            return next;
                          })
                        }
                      />
                    ))}
                  </SettingsTable>
                )}
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setAddingInside(true)}
                    className="flex h-13 w-full items-center gap-2 border-t border-divider px-[34px] text-body font-medium text-accent-text outline-none hover:bg-accent-subtle focus-visible:shadow-focus"
                  >
                    <Icon icon={Add01Icon} size="sm" className="size-[18px]" />
                    {t("list.addInside")}
                  </button>
                )}
              </SettingsTableSection>
            )}

            {canEdit && (
              <SettingsSaveRow
                dirty={draft.dirty}
                saving={update.isPending}
                error={draft.dirty && update.error ? messageForError(update.error) : null}
                onSave={() => void save()}
              />
            )}
          </SettingsSheet>
        )}
      </SettingsPage>

      <AssignPeopleModal
        isOpen={assigning}
        onCloseAction={() => setAssigning(false)}
        basePath="/departments"
        assignableId={department.id}
        assignableName={department.name}
        kind="department"
        semantics="replace"
        invalidateKeys={[[DEPARTMENTS_QUERY_KEY]]}
      />
      {addingInside && (
        <AddDepartmentDialog tree={live} parentId={department.id} onClose={() => setAddingInside(false)} onAdded={() => {}} />
      )}
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changedName={department.name}
      />
    </>
  );
};
