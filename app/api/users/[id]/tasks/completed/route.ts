import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { pageArgs } from "@/api/modules/lifecycle/taskQueryArgs";

type RouteContext = { params: Promise<{ id: string }> };

/** Done tasks about the person, the latest first, paged. */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  const params = new URL(req.url).searchParams;
  return NextResponse.json(
    await hrisApiLifecycleService.personCompletedTasks(id, { assignee: params.get("assignee"), ...pageArgs(params) }),
  );
});
