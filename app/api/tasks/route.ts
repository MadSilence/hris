import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { viewArg } from "@/api/modules/lifecycle/taskQueryArgs";

/** The sidebar Tasks page: My tasks or All tasks, with the Person and Assignee filters. */
export const GET = apiRequestWrapper(async (req: Request) => {
  const params = new URL(req.url).searchParams;
  return NextResponse.json(
    await hrisApiLifecycleService.tasksPage({ view: viewArg(params), person: params.get("person"), assignee: params.get("assignee") }),
  );
});
