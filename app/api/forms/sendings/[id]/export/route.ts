import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { formatOf, streamBinary } from "@/api/utils/exportResponse";
import { hrisApiFormsService } from "@/api/modules/forms/services";

type RouteContext = { params: Promise<{ id: string }> };

/** One sending's answers as a file; the format rides the query, the file name is Java's. */
export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  return streamBinary(await hrisApiFormsService.export(id, formatOf(req)));
});
