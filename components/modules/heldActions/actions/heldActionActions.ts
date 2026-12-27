"use server";

import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import { hrisHeldActionsService } from "@/api/modules/heldActions/services";
import type { HoldActionRequestDTO } from "@/api/modules/heldActions/dto";
import type { HeldAction } from "@/models/heldActions";

/**
 * A screen's answer, held on the server until its `executeAt`. A refusal
 * comes back now, with the code the direct endpoint would have answered.
 */
export async function holdActionAction(request: HoldActionRequestDTO): Promise<ActionResult<HeldAction>> {
  return runAction("holdActionAction", () => hrisHeldActionsService.hold(request));
}

/** Undo — refused with `ALREADY_APPLIED` when it was too late. */
export async function cancelHeldActionAction(id: string): Promise<ActionResult<void>> {
  return runAction("cancelHeldActionAction", () => hrisHeldActionsService.cancel(id));
}

/** Undo has the keyboard's focus: the answer waits while it does. */
export async function waitHeldActionAction(id: string): Promise<ActionResult<void>> {
  return runAction("waitHeldActionAction", () => hrisHeldActionsService.wait(id));
}

/** The toast was closed: apply it now rather than at `executeAt`. */
export async function applyHeldActionAction(id: string): Promise<ActionResult<void>> {
  return runAction("applyHeldActionAction", () => hrisHeldActionsService.apply(id));
}
