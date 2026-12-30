import * as React from "react";
import { useTranslations } from "next-intl";
import { ACTION_ORDER, buildFieldAccessBody, buildFieldAccessPayload, draftFromRows, isLegalName, keptFromRows, type FieldAccessDraft } from "@/components/modules/settings/modules/roles/utils/fieldAccessDraft";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import { useRoleFieldAccess } from "@/components/modules/settings/modules/roles/hooks/useRoleFieldAccess";
import { useRolePermissions } from "@/components/modules/settings/modules/roles/hooks/useRolePermissions";
import type { RolePermissionDTO } from "@/api/modules/roles/dto/RolePermissionsDTO";
import type { Role } from "@/models/role/Role";
import type { FieldDTO } from "@/models/user/fields";
import { countFieldChanges, fieldChanges, fieldSections, fullFieldDraft } from "../fields/fieldGrid";
import { accessChanges } from "../grid/changes";
import { countChanges, draftOf, fullDraft, permissionsOf, sameDraft, swapTeams, type AccessDraft } from "../grid/draft";
import type { ReviewLine } from "../grid/ReviewDialog";
import type { LevelId } from "../grid/rows";
import { useGridWords } from "../grid/useGridWords";
import { useGrantsDraft } from "./useGrantsDraft";

const NONE: AccessDraft = {};
const NO_FIELDS: FieldDTO[] = [];
const NO_CELLS: FieldAccessDraft = {};

/** One tab of the role page: what it shows, what was changed in it, and its save. */
export type RoleGrid<T> = {
  saved: T;
  draft: T;
  /** What everyone has, drawn grey; empty on All employees' own page. */
  base: T;
  ready: boolean;
  error: unknown;
  retry: () => void;
  dirty: boolean;
  changes: number;
  lines: () => ReviewLine[];
  change: (draft: T) => void;
  drop: () => void;
  save: () => Promise<void>;
  saving: boolean;
  saveError: unknown;
  /** A save met somebody else's: the draft stands on theirs. */
  savedElsewhere: boolean;
};

const ownTeams = (role: Role, permissions: readonly RolePermissionDTO[]) => (role.isTeamLead ? swapTeams(permissions) : [...permissions]);

/** @param everyone the All employees role */
export const useRoleAccessGrid = (role: Role, everyone: Role | undefined): RoleGrid<AccessDraft> => {
  const words = useGridWords(role.isTeamLead);
  const grants = useRolePermissions(role.id);
  const base = useRolePermissions(everyone?.id ?? "");
  const saved = React.useMemo(
    () => (role.systemOwner ? fullDraft() : draftOf(ownTeams(role, grants.data?.permissions ?? []))),
    [role, grants.data],
  );
  const alone = role.isDefault || role.systemOwner || !everyone;
  const all = React.useMemo(() => (alone ? NONE : draftOf(ownTeams(role, base.data?.permissions ?? []))), [alone, role, base.data]);
  const draft = useGrantsDraft(saved, grants.data?.version, sameDraft);
  return {
    saved: draft.saved,
    draft: draft.value,
    base: all,
    ready: Boolean(grants.data && (alone || base.data)),
    error: grants.error ?? (alone ? null : base.error),
    retry: () => {
      void grants.refetch();
      if (!alone) void base.refetch();
    },
    dirty: draft.dirty,
    changes: countChanges(draft.saved, draft.value),
    lines: () => accessChanges(draft.saved, draft.value, all).map((one) => ({ gain: one.gain, text: words.change(one) })),
    change: draft.change,
    drop: draft.drop,
    save: async () => {
      try {
        await grants.save({ permissions: ownTeams(role, permissionsOf(draft.value)), version: draft.version });
      } catch (refusal) {
        draft.refused(refusal);
        throw refusal;
      }
      draft.drop();
    },
    saving: grants.saving,
    saveError: grants.saveError,
    savedElsewhere: draft.savedElsewhere,
  };
};

export const useRoleFieldsGrid = (role: Role, everyone: Role | undefined) => {
  const t = useTranslations("roles");
  const words = useGridWords();
  const fields = useUserFields();
  const groups = useAttributeGroups();
  const grants = useRoleFieldAccess(role.id);
  const base = useRoleFieldAccess(everyone?.id ?? "");
  const list = fields.data ?? NO_FIELDS;
  const saved = React.useMemo(
    () => (role.systemOwner ? fullFieldDraft(list) : draftFromRows(grants.data?.fields)),
    [role.systemOwner, list, grants.data],
  );
  const kept = React.useMemo(() => keptFromRows(grants.data?.fields), [grants.data]);
  const alone = role.isDefault || role.systemOwner || !everyone;
  const all = React.useMemo(() => (alone ? NO_CELLS : draftFromRows(base.data?.fields)), [alone, base.data]);
  const same = (a: FieldAccessDraft, b: FieldAccessDraft) =>
    JSON.stringify(buildFieldAccessPayload(a, list)) === JSON.stringify(buildFieldAccessPayload(b, list));
  const draft = useGrantsDraft(saved, grants.data?.version, same);
  const sections = React.useMemo(() => fieldSections(list, groups.data ?? []), [list, groups.data]);
  const inOrder = sections.flatMap((section) => section.fields);
  const ids = inOrder.map((field) => field.id);
  const grid: RoleGrid<FieldAccessDraft> = {
    saved: draft.saved,
    draft: draft.value,
    base: all,
    // Without the sections every field would first stand under "Other fields" and then jump.
    ready: Boolean(fields.data && grants.data && !groups.isLoading && (alone || base.data)),
    error: fields.error ?? grants.error ?? (alone ? null : base.error),
    retry: () => {
      void fields.refetch();
      void grants.refetch();
      if (!alone) void base.refetch();
    },
    dirty: draft.dirty,
    changes: countFieldChanges(draft.saved, draft.value, ids),
    lines: () =>
      fieldChanges(draft.saved, draft.value, all, ids).map(({ id, column, gain, box }) => ({
        gain,
        text: t.rich("review.field", {
          field: isLegalName(id) ? t("fields.legalName") : inOrder.find((field) => field.id === id)?.label ?? id,
          who: t(`review.who.${column === "reports" && box.wide ? "reportsBelow" : column}`),
          level: FIELD_LEVEL[ACTION_ORDER[box.level]] ? words.level(FIELD_LEVEL[ACTION_ORDER[box.level]]!) : t("levels.none"),
          b: (chunks) => <b className="font-semibold text-primary">{chunks}</b>,
        }),
      })),
    change: draft.change,
    drop: draft.drop,
    save: async () => {
      try {
        await grants.save(buildFieldAccessBody(draft.value, list, draft.version, kept));
      } catch (refusal) {
        draft.refused(refusal);
        throw refusal;
      }
      draft.drop();
    },
    saving: grants.saving,
    saveError: grants.saveError,
    savedElsewhere: draft.savedElsewhere,
  };
  return { grid, sections };
};

/** The words of a field's levels, by the order the levels are saved in. */
export const FIELD_LEVEL: readonly (LevelId | null)[] = [null, "sees", "asks", "changes", "manages"];
