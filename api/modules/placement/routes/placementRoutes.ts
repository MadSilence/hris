import { NextResponse } from "next/server";
import { hrisPlacementService } from "@/api/modules/placement/services";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import type { PlacementKind } from "@/models/placement";

type RouteContext = { params: Promise<{ id: string }> };

/** The GET of `/api/…/[id]/archive-impact`: who is inside, and what the archive stops. */
export const placeArchiveImpactRoute = (kind: PlacementKind) =>
  apiRequestWrapper(async (_req: Request, context: RouteContext) => {
    const { id } = await context.params;
    return NextResponse.json(await hrisPlacementService.archiveImpact(kind, id));
  });

/** The GET of `/api/…/[id]/delete-impact`: who is inside, and what goes with it. */
export const placeDeleteImpactRoute = (kind: PlacementKind) =>
  apiRequestWrapper(async (_req: Request, context: RouteContext) => {
    const { id } = await context.params;
    return NextResponse.json(await hrisPlacementService.deleteImpact(kind, id));
  });
