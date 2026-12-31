import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiDocumentSendingsService } from "@/api/modules/documentSendings/services";
import type { SendingPeopleShow } from "@/api/modules/documentSendings/dto";

type RouteContext = { params: Promise<{ id: string }> };

const SHOWS: SendingPeopleShow[] = ["ALL", "NOT_SIGNED", "SIGNED", "SKIPPED"];

export const GET = apiRequestWrapper(async (req: Request, context: RouteContext) => {
  const { id } = await context.params;
  const params = new URL(req.url).searchParams;
  return Response.json(
    await hrisApiDocumentSendingsService.people(id, {
      q: params.get("q") ?? undefined,
      show: SHOWS.find((show) => show === params.get("show")) ?? "ALL",
      offset: Number(params.get("offset") ?? 0) || 0,
      size: Number(params.get("size") ?? 50) || 50,
    }),
  );
});
