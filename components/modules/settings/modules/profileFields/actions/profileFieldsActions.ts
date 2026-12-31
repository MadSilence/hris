"use server";

import { profileFieldsService } from "@/api/modules/profileFields";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { ProfileFields, ProfileFieldsRequest } from "@/models/attribute/profileFields";

export async function saveProfileFieldsAction(input: ProfileFieldsRequest): Promise<ActionResult<ProfileFields>> {
  return runAction("saveProfileFieldsAction", () => profileFieldsService.save(input));
}
