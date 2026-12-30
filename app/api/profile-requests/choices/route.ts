import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisProfileChangesService } from "@/api/modules/profileChanges";

/** POST for a read: the people travel in the body. */
export const POST = apiRequestWrapper(async (req: Request) => {
  const { userIds } = (await req.json()) as { userIds: string[] };
  return NextResponse.json(await hrisProfileChangesService.choices(userIds));
});
