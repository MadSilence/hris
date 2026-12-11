import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiAttendanceService } from "@/api/modules/attendance/services";

export const GET = apiRequestWrapper(async (req: Request) => {
  const date = new URL(req.url).searchParams.get("date");
  return NextResponse.json(await hrisApiAttendanceService.payPeriod(date));
});
