import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { userSettingsRoutes } from "@/api/modules/userSettings/routes";

export const GET = apiRequestWrapper(async () => userSettingsRoutes.getUserSettings());
