import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiAttendanceService } from "@/api/modules/attendance/services";

export const GET = apiRequestWrapper(async () => NextResponse.json(await hrisApiAttendanceService.personalSchedules()));
