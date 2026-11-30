import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { pageArgs, viewArg } from "@/api/modules/lifecycle/taskQueryArgs";

/** The page's Completed sub-view, the latest first, paged. */
export const GET = apiRequestWrapper(async (req: Request) => {
  const params = new URL(req.url).searchParams;
  return NextResponse.json(
    await hrisApiLifecycleService.completedTasks({
      view: viewArg(params),
      person: params.get("person"),
      assignee: params.get("assignee"),
      ...pageArgs(params),
    }),
  );
});
