"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiSalaryService } from "@/api/modules/salary/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type {
  SalaryChangeResult,
  SalaryChangeUpdate,
  SalaryChangeWrite,
  SalaryExtraDTO,
  SalaryExtraWrite,
  OvertimeChange,
  PersonOvertime,
} from "@/models/salary";

async function run<T>(context: string, body: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await body() };
  } catch (error) {
    return toActionError(error, context);
  }
}

/** Change salary, Add salary, schedule a change. Java refuses what may not be (SAL…), never this file. */
export async function createSalaryChangeAction(
  input: { userId: string } & SalaryChangeWrite,
): Promise<ActionResult<SalaryChangeResult>> {
  const { userId, ...write } = input;
  return run("createSalaryChangeAction", () => hrisApiSalaryService.createChange(userId, write));
}

/** Edit a scheduled change: partial, with the version the window opened (E00409 on a stale one). */
export async function updateSalaryChangeAction(
  input: { userId: string; changeId: string } & SalaryChangeUpdate,
): Promise<ActionResult<SalaryChangeResult>> {
  const { userId, changeId, ...update } = input;
  return run("updateSalaryChangeAction", () => hrisApiSalaryService.updateChange(userId, changeId, update));
}

/** Cancel a scheduled change; the others ahead stay. */
export async function deleteSalaryChangeAction(input: { userId: string; changeId: string }): Promise<ActionResult<void>> {
  return run("deleteSalaryChangeAction", () => hrisApiSalaryService.deleteChange(input.userId, input.changeId));
}

export async function createSalaryExtraAction(
  input: { userId: string } & SalaryExtraWrite,
): Promise<ActionResult<SalaryExtraDTO>> {
  const { userId, ...write } = input;
  return run("createSalaryExtraAction", () => hrisApiSalaryService.createExtra(userId, write));
}

/** Edit an extra: the whole form, with its version. */
export async function updateSalaryExtraAction(
  input: { userId: string; extraId: string } & SalaryExtraWrite,
): Promise<ActionResult<SalaryExtraDTO>> {
  const { userId, extraId, ...write } = input;
  return run("updateSalaryExtraAction", () => hrisApiSalaryService.updateExtra(userId, extraId, write));
}

/** Remove an extra: deleted if it never paid, ended otherwise — the reply does not differ. */
export async function deleteSalaryExtraAction(input: { userId: string; extraId: string }): Promise<ActionResult<void>> {
  return run("deleteSalaryExtraAction", () => hrisApiSalaryService.deleteExtra(input.userId, input.extraId));
}

/** A person's overtime terms from a day on; the company's own terms take the exception away. */
export async function updatePersonOvertimeAction(
  input: { userId: string } & OvertimeChange,
): Promise<ActionResult<PersonOvertime>> {
  return run("updatePersonOvertimeAction", () =>
    hrisApiSalaryService.updateOvertime(input.userId, { terms: input.terms, from: input.from }));
}

/** Takes back the overtime terms planned for the person. */
export async function cancelPlannedOvertimeAction(input: { userId: string }): Promise<ActionResult<PersonOvertime>> {
  return run("cancelPlannedOvertimeAction", () => hrisApiSalaryService.cancelPlannedOvertime(input.userId));
}
