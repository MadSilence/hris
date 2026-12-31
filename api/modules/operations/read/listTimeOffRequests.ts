import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestStatus";
import type { TimeOffRequest } from "@/models/timeOff/TimeOffRequest";
import { cut, type Operation } from "../operation";
import { policyNames, type PolicyNames } from "./names";

export const requestView = (r: TimeOffRequest, name: PolicyNames) => ({
  id: r.id,
  personId: r.userId,
  policyId: r.policyId,
  policyName: name(r.policyId),
  policyColor: name.color(r.policyId),
  status: r.status,
  startDate: r.startDate,
  endDate: r.endDate,
  startPart: r.startPart,
  endPart: r.endPart,
  ...(r.fromHour != null ? { fromHour: r.fromHour, toHour: r.toHour } : {}),
  amount: r.requestedAmount,
  unit: r.unit ?? "DAYS",
});

/** A person's requests, by year and status. */
export const listTimeOffRequests = {
  name: "list_time_off_requests",
  description: "Lists a person's time-off requests, optionally for one year and one status.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
  inputSchema: {
    type: "object",
    properties: {
      personId: { type: "string", format: "uuid" },
      year: { type: "integer", minimum: 2000, maximum: 2100 },
      status: { type: "string", enum: Object.values(TimeOffRequestStatus) },
    },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId, year, status }) => {
    const [requests, name] = await Promise.all([
      hrisTimeOffRequestsService.listByUserId(personId, { year: year ?? null, status: status ?? null }),
      policyNames(),
    ]);
    return cut(requests.map((r) => requestView(r, name)));
  },
} satisfies Operation<{ personId: string; year?: number; status?: string }>;
