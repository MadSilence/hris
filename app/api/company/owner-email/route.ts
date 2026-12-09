import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { ownerEmailService } from "@/api/modules/auth/services/ownerEmailService";

/** Whether the app's banner asks the owner to confirm their address. */
export const GET = apiRequestWrapper(async () => NextResponse.json(await ownerEmailService.status()));
