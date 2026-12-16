import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";

/** Home's block: the running process the signed-in person is about, or 204 when there is none. */
export const GET = apiRequestWrapper(async () => {
  const mine = await hrisApiLifecycleService.myProcess();
  return mine ? NextResponse.json(mine) : new Response(null, { status: 204 });
});
