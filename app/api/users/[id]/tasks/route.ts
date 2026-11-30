import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";

type RouteContext = { params: Promise<{ id: string }> };

/** The profile's Tasks tab: open and waiting tasks about the person (LIFECYCLE_PROCESSES.md § 4.12). */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  const assignee = new URL(req.url).searchParams.get("assignee");
  return NextResponse.json(await hrisApiLifecycleService.personTasks(id, assignee));
});
