import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiAttendanceService } from "@/api/modules/attendance/services";
import type { AttendanceExportRequest } from "@/models/attendance";

/** POST for a read: the filter rows travel in the body. */
export const POST = apiRequestWrapper(async (req: Request) => {
  const body = (await req.json()) as AttendanceExportRequest;
  return NextResponse.json(await hrisApiAttendanceService.exportPreview(body));
});
