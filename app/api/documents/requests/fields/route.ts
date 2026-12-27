import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiSigningService } from "@/api/modules/signing/services";
import type { NoteFieldsPayload } from "@/api/modules/signing/dto";

/** Which profile fields a note to these people may use. */
export const POST = apiRequestWrapper(async (req: Request) => {
  const { userIds, segment } = (await req.json()) as NoteFieldsPayload;
  return Response.json(await hrisApiSigningService.noteFields({ userIds, segment }));
});
