"use server";

import { profileFieldsService } from "@/api/modules/profileFields";
import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type { ProfileFields, ProfileFieldsRequest } from "@/models/attribute/profileFields";

export async function saveProfileFieldsAction(input: ProfileFieldsRequest): Promise<ActionResult<ProfileFields>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await profileFieldsService.save(input) };
  } catch (error) {
    return toActionError(error, "saveProfileFieldsAction");
  }
}
