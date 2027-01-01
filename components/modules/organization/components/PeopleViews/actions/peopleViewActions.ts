"use server";

import { hrisApiPeopleViewsService } from "@/api/modules/peopleViews/services/hrisApiPeopleViewsService";
import type { PeopleView, ViewPayload } from "@/models/peopleView";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function createViewAction(name: string, payload: ViewPayload): Promise<ActionResult<PeopleView>> {
  return runAction("peopleViewActions", () => hrisApiPeopleViewsService.create({ name, payload }));
}

/** Rename — the name alone; the definition a view was saved with stays as it was. */
export async function renameViewAction(id: string, name: string): Promise<ActionResult<PeopleView>> {
  return runAction("peopleViewActions", () => hrisApiPeopleViewsService.update(id, { name }));
}

/** Drop saves the order at once: the views are personal, so there is nothing to confirm. */
export async function reorderViewsAction(ids: string[]): Promise<ActionResult<PeopleView[]>> {
  return runAction("peopleViewActions", () => hrisApiPeopleViewsService.reorder(ids));
}
