import { hrisApiUsersService, UsersSearchArgs } from "../../services/hrisUsersService";
import { formatOf, streamBinary } from "@/api/utils/exportResponse";
import type { PeopleExportRequest } from "@/models/user/peopleExport";
import type { UsersSearchRequest } from "@/models/user/fields";
import type { PeopleGroupingParam } from "@/api/modules/users/dto";

const groupingOf = (req: Request): PeopleGroupingParam | null => {
  const by = new URL(req.url).searchParams.get("by");
  return by === "DEPARTMENT" || by === "TEAM" || by === "OFFICE" ? by : null;
};
const BAD_GROUPING = () =>
  // i18n-exempt: technical, never shown
  Response.json({ code: "BAD_REQUEST", message: "by must be DEPARTMENT, TEAM or OFFICE" }, { status: 400 });

// Mutations go through server actions; reads go through these methods only where a route handler exists.
export class UsersRoutes {
  public async searchUsers(req: Request) {
    const body = (await req.json().catch(() => ({}))) as UsersSearchArgs;
    const result = await hrisApiUsersService.searchUsers(body);
    return Response.json(result);
  }

  /**
   * The People table's view as a file. The query string's format wins over the body's; the rest of the body is
   * passed on, and the backend decides which columns the caller may carry out.
   */
  public async exportUsers(req: Request) {
    const body = (await req.json().catch(() => ({}))) as Partial<PeopleExportRequest>;
    const request: PeopleExportRequest = {
      ...body,
      columns: Array.isArray(body.columns) ? body.columns : [],
      allColumns: body.allColumns === true,
      format: formatOf(req),
    };
    return streamBinary(await hrisApiUsersService.exportUsers(request));
  }

  /** The number behind the directory's Drafts segment. Listing them is searchUsers with drafts: "ONLY". */
  async draftCount() {
    return Response.json(await hrisApiUsersService.draftCount());
  }

  /** Rows the People table holds for its current search, counted the way a whole-filter operation resolves it. */
  async searchCount(req: Request) {
    const body = (await req.json().catch(() => ({}))) as UsersSearchRequest;
    return Response.json(await hrisApiUsersService.searchCount(body));
  }

  /** `?by=DEPARTMENT|TEAM|OFFICE` — every group's count for one search. */
  async searchGroupCounts(req: Request) {
    const by = groupingOf(req);
    if (!by) return BAD_GROUPING();
    const body = (await req.json().catch(() => ({}))) as UsersSearchRequest;
    return Response.json(await hrisApiUsersService.searchGroupCounts(by, body));
  }

  async getFields() {
    const fields = await hrisApiUsersService.getFields();
    return Response.json(fields);
  }

  /** `?by=DEPARTMENT|TEAM|OFFICE` — anything else is the caller's mistake, answered before Java is asked. */
  async getGroupOptions(req: Request) {
    const by = groupingOf(req);
    if (!by) return BAD_GROUPING();
    return Response.json(await hrisApiUsersService.getGroupOptions(by));
  }

  async orgChart(_req: Request) {
    const data = await hrisApiUsersService.orgChart();
    return Response.json(data);
  }

  /** `?type=DEPARTMENT|TEAM` — the chart's units view; anything else is answered before Java is asked. */
  async orgChartUnits(req: Request) {
    const type = new URL(req.url).searchParams.get("type");
    if (type !== "DEPARTMENT" && type !== "TEAM") {
      // i18n-exempt: technical, never shown
      return Response.json({ code: "BAD_REQUEST", message: "type must be DEPARTMENT or TEAM" }, { status: 400 });
    }
    return Response.json(await hrisApiUsersService.orgChartUnits(type));
  }
}

export const usersRoutes = new UsersRoutes();
