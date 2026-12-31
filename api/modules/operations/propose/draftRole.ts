import { accessOf, givesProblem, gridChanges, thingName, whoKey, withGives, type GridGive } from "@/api/modules/roles/access/roleGrid";
import type { RolePermissionDTO } from "@/api/modules/roles/dto/RolePermissionsDTO";
import { hrisApiRolesService } from "@/api/modules/roles/services/hrisRolesService/hrisApiRolesService";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { permissionsOf } from "@/components/modules/settings/modules/roles/grid/draft";
import { GRID_ROWS } from "@/components/modules/settings/modules/roles/grid/rows";
import { catalogueFor } from "@/i18n/catalogue";
import { freeCopyName } from "@/lib/copyName";
import { canAccess } from "@/models/access";
import type { Operation, OperationError } from "../operation";
import { GIVES_SCHEMA, GIVES_WORDS } from "./roleGives";

const NAME_MAX = 100;
const DESCRIPTION_MAX = 300;

/** A role as the chat drafts it: a name and what it gives, on top of the role it copies when it copies one. */
export type RoleDraft = {
  name: string;
  description: string | null;
  copyOf: { id: string; name: string } | null;
  permissions: RolePermissionDTO[];
  /** What it gives beyond what everyone has, for the card: keys of the roles page's words. */
  gives: { thing: GridGive["thing"]; whose: ReturnType<typeof whoKey>; level: GridGive["level"] }[];
};

type DraftRoleArgs = { name?: string; description?: string; copyOf?: string; gives?: GridGive[] };

/** What only Admin holds stays with Admin: the server leaves it out of a copy too. */
const ADMIN_ONLY = new Set(GRID_ROWS.filter((row) => row.adminOnly).flatMap((row) => row.levels.flatMap((level) => level.grants.map(([code]) => code))));
const withoutAdmins = (permissions: readonly RolePermissionDTO[]) => permissions.filter((row) => !ADMIN_ONLY.has(row.resourceCode));

const refused = (code: string, message: string): OperationError => ({ error: { code, message } });

/** A role the draft tool returned: drawn as its card, stored nowhere until the person saves it on the new role's page. */
export const roleDraftOf = (value: unknown): RoleDraft | null => {
  const draft = (value as { roleDraft?: Partial<RoleDraft> } | null)?.roleDraft;
  return draft && typeof draft.name === "string" && Array.isArray(draft.permissions) && Array.isArray(draft.gives) ? (draft as RoleDraft) : null;
};

export const draftRole: Operation<DraftRoleArgs> = {
  name: "draft_role",
  description:
    "Drafts a new role from what the person said, or a copy of one of the company's roles (copyOf, its id from get_role) with changes on top. Shown as a card the person opens on the new role's page, filled in; nothing is stored until they save it there. Name it after the people who will have it, as they would say it. A new role adds to what everyone already has: don't repeat that." +
    GIVES_WORDS,
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", maxLength: NAME_MAX, description: "Left out for a plain copy: it is then named after the role it copies." },
      description: { type: "string", maxLength: DESCRIPTION_MAX, description: "One short line on who has it, if the person said more than the name does. Not for a copy." },
      copyOf: { type: "string", format: "uuid" },
      gives: GIVES_SCHEMA,
    },
    additionalProperties: false,
  },
  handler: async ({ name, description, copyOf, gives = [] }) => {
    const problem = givesProblem(gives);
    if (problem) return refused("INVALID_ARGUMENTS", problem);
    const [roles, access] = await Promise.all([hrisApiRolesService.getRoles(true), hrisApiUsersService.getOwnAccess()]);
    if (!canAccess({ access, resource: "ROLES.ROLE", action: "EDIT" })) {
      return refused("ACCESS_DENIED", "The person may not make roles. An admin can.");
    }
    const source = copyOf ? roles.find((role) => role.id === copyOf) : undefined;
    if (copyOf && !source) return refused("NOT_FOUND", "There is no such role: take its id from get_role.");
    if (source?.systemOwner) return refused("CANNOT_APPLY", "The System owner role is not copied: the company has one of its kind.");
    if (source?.locked === "BEYOND_YOURS") return refused("CANNOT_APPLY", "That role can do more than the person asking, so they can't copy it.");
    const said = name?.replace(/\s+/g, " ").trim();
    if (!said && !source) return refused("INVALID_ARGUMENTS", "The role needs a name: take it from what the person said.");

    const everyone = roles.find((role) => role.isDefault);
    const [copied, all] = await Promise.all([
      source ? hrisApiRolesService.getRolePermissions(source.id) : null,
      everyone ? hrisApiRolesService.getRolePermissions(everyone.id) : null,
    ]);
    // A copy of Team lead is an ordinary role: its team is the one the person is in.
    const role = { isTeamLead: false };
    const base = accessOf(role, all?.permissions ?? []);
    const start = accessOf(role, withoutAdmins(copied?.permissions ?? []));
    const draft = withGives(start, base, gives);
    const copyName = catalogueFor("en").settings.roles.table.copyName;
    const roleDraft: RoleDraft = {
      name: freeCopyName(said || copyName.replace("{name}", source?.name ?? ""), roles.map((one) => one.name)),
      description: source ? null : description?.trim() || null,
      copyOf: source ? { id: source.id, name: source.name } : null,
      permissions: permissionsOf(draft),
      gives: gridChanges({}, draft, base).map(({ thing, to }) => ({ thing, whose: whoKey(to.who, role), level: to.level })),
    };
    return {
      roleDraft,
      holds: roleDraft.gives.map(({ thing }) => thingName(thing)),
      note: "Shown to the person as a card. Nothing is stored: they open it on the new role's page, check what it gives and save it there.",
    };
  },
};
