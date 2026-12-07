import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { timeOffPolicyAssignmentsRoutes } from "@/api/modules/timeOff/timeOffPolicyAssignments/routes";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/** A read shaped as a POST (it asks about a list of people): what assigning this policy would produce, before it does. */
export const POST = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return timeOffPolicyAssignmentsRoutes.impact(req, id);
});
