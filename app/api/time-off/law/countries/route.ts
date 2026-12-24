import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { leaveLawRoutes } from "@/api/modules/timeOff/leaveLaw/routes";

export const GET = apiRequestWrapper(async (req: Request) => leaveLawRoutes.countries(req));
