import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiFormsService } from "@/api/modules/forms/services";

/** The company's forms, or with `?archived=true` its archive. Java decides who sees them (`FormAccess`). */
export const GET = apiRequestWrapper(async (req: Request) => {
  const archived = new URL(req.url).searchParams.get("archived") === "true";
  return NextResponse.json(await hrisApiFormsService.list(archived));
});
