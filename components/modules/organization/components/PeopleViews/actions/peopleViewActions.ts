"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiPeopleViewsService } from "@/api/modules/peopleViews/services/hrisApiPeopleViewsService";
import type { PeopleView, ViewPayload } from "@/models/peopleView";
import { toActionError } from "@/lib/errors/withActionError";

export type ViewActionResult<T> = {
  status: ActionStatus;
  data?: T;
  errorMessage?: string;
};

export async function createViewAction(name: string, payload: ViewPayload): Promise<ViewActionResult<PeopleView>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiPeopleViewsService.create({ name, payload }) };
  } catch (error) {
    return toActionError(error, "peopleViewActions");
  }
}

/** Rename — the name alone; the definition a view was saved with stays as it was. */
export async function renameViewAction(id: string, name: string): Promise<ViewActionResult<PeopleView>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiPeopleViewsService.update(id, { name }) };
  } catch (error) {
    return toActionError(error, "peopleViewActions");
  }
}

/** Drop saves the order at once: the views are personal, so there is nothing to confirm. */
export async function reorderViewsAction(ids: string[]): Promise<ViewActionResult<PeopleView[]>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await hrisApiPeopleViewsService.reorder(ids) };
  } catch (error) {
    return toActionError(error, "peopleViewActions");
  }
}

export async function deleteViewAction(id: string): Promise<ViewActionResult<void>> {
  try {
    await hrisApiPeopleViewsService.remove(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "peopleViewActions");
  }
}
