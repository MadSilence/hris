import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { NotFoundError } from "@/components/clients/exceptions";
import { displayName } from "@/models/user/personName";
import { ifAllowed, NOT_VISIBLE } from "../operation";
import { healthDataAllowed, WITHHELD } from "../healthScope";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";

/** A policy's name by its id, and its colour for the dot beside the name. */
export type PolicyNames = ((id: string) => string) & { color: (id: string) => string | null };

/**
 * Policy names beside policy ids, so a model never repeats an id to a person. Reading the catalogue is a right of
 * its own; a reader without it gets {@link NOT_VISIBLE}, not a missing name. A withheld policy keeps no colour either:
 * a colour can name it as well as its name.
 */
export const policyNames = async (): Promise<PolicyNames> => {
  const policies = await ifAllowed(() => hrisTimeOffPoliciesService.list());
  if (policies === NOT_VISIBLE) return Object.assign(() => NOT_VISIBLE, { color: () => null });
  const health = healthDataAllowed();
  const withheld = (p: (typeof policies)[number]) => !health && p.leaveTypeCategory === LeaveTypeCategory.Sick;
  const byId = new Map(policies.map((p) => [p.id, withheld(p) ? WITHHELD : p.name]));
  const colours = new Map(policies.map((p) => [p.id, withheld(p) ? null : (p.color ?? null)]));
  return Object.assign((id: string) => byId.get(id) ?? NOT_VISIBLE, { color: (id: string) => colours.get(id) ?? null });
};

/** The names of people an answer knows by id only. */
export const peopleNames = async (ids: readonly string[]): Promise<(id: string) => string> => {
  const names = new Map(
    await Promise.all(
      [...new Set(ids)].map(async (id) => {
        const name = await ifAllowed(() => hrisApiUsersService.getUser(id).then(displayName)).catch((error) => {
          // Somebody who is gone must not cost the reader the rest of the list.
          if (error instanceof NotFoundError) return NOT_VISIBLE;
          throw error;
        });
        return [id, name] as const;
      }),
    ),
  );
  return (id) => names.get(id) ?? NOT_VISIBLE;
};

/** What a reference is said by: null when there is nobody, {@link NOT_VISIBLE} when the name is hidden. */
export const named = (ref: { name: string | null } | null | undefined): string | null => (ref ? (ref.name ?? NOT_VISIBLE) : null);

/** The title of a task that asks for a leave's document would say "doctor's note", so a model reads a plain one. */
export const taskTitle = (task: { title: string; timeOff?: unknown }): string =>
  task.timeOff && !healthDataAllowed() ? "Upload a document" : task.title;

/**
 * Whether a leave policy's name must be kept from the model, for reads that carry the name and no id. A catalogue
 * that cannot be read proves no name harmless, so every one of them is withheld then.
 */
export const leaveNameWithheld = async (): Promise<(name: string) => boolean> => {
  if (healthDataAllowed()) return () => false;
  try {
    const policies = await hrisTimeOffPoliciesService.list();
    const harmless = new Set(policies.filter((p) => p.leaveTypeCategory !== LeaveTypeCategory.Sick).map((p) => p.name));
    const health = new Set(policies.filter((p) => p.leaveTypeCategory === LeaveTypeCategory.Sick).map((p) => p.name));
    return (name) => health.has(name) || !harmless.has(name);
  } catch {
    return () => true;
  }
};
