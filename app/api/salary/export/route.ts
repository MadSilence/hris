import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { formatOf, streamBinary } from "@/api/utils/exportResponse";
import { hrisApiSalaryService } from "@/api/modules/salary/services";
import type { SalaryExportRequest } from "@/models/salary";

/**
 * The Salary page's current view as a file (EXPORT.md: a route streaming the file) — a POST, because the request carries
 * the filters; the format rides the query (`?format=csv|xlsx`), the file name is Java's.
 */
export const POST = apiRequestWrapper(async (req: Request) => {
  const body = (await req.json().catch(() => ({ tab: "PAY_PERIOD" }))) as SalaryExportRequest;
  return streamBinary(await hrisApiSalaryService.exportView(body, formatOf(req)));
});
