import { profileFieldsRoutes } from "@/api/modules/profileFields/profileFieldsRoutes";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";

export const GET = apiRequestWrapper(async () => profileFieldsRoutes.get());
