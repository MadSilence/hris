import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisArchiveImpactService } from "@/api/modules/archiveImpact/services";

type RouteContext = { params: Promise<{ id: string }> };

/** The GET of `/api/…/[id]/archive-impact` for the domain at `basePath`. */
export const archiveImpactRoute = (basePath: string) =>
  apiRequestWrapper(async (_req: Request, context: RouteContext) => {
    const { id } = await context.params;
    return NextResponse.json(await hrisArchiveImpactService.archiveImpact(basePath, id));
  });

/** The GET of `/api/…/[id]/restore-impact` for the domain at `basePath`. */
export const restoreImpactRoute = (basePath: string) =>
  apiRequestWrapper(async (_req: Request, context: RouteContext) => {
    const { id } = await context.params;
    return NextResponse.json(await hrisArchiveImpactService.restoreImpact(basePath, id));
  });
