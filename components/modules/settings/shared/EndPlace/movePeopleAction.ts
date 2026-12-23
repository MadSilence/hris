"use server";

import { hrisPlacementService } from "@/api/modules/placement/services";
import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type { MovePeopleInput } from "@/models/placement";

export async function movePeopleAction(input: MovePeopleInput): Promise<ActionResult<void>> {
  try {
    await hrisPlacementService.movePeople(input);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "movePeopleAction");
  }
}
