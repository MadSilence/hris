import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { timeOffPoliciesRoutes } from "@/api/modules/timeOff/timeOffPolicies/routes";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/** A read that needs the edited policy as its question, so it is a POST. */
export const POST = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return timeOffPoliciesRoutes.changeImpact(req, id);
});
