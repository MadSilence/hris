import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";

export const GET = apiRequestWrapper(async (req: Request) => {
  const params = new URL(req.url).searchParams;
  const finished = params.get("finished");
  return NextResponse.json(await hrisApiLifecycleService.listProcesses({
    // Absent means every process, finished ones included — so false travels on as false.
    finished: finished === null ? undefined : finished === "true",
    userId: params.get("userId"),
  }));
});
