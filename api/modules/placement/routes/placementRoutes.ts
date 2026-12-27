import { NextResponse } from "next/server";
import { hrisPlacementService } from "@/api/modules/placement/services";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { formatOf, streamBinary } from "@/api/utils/exportResponse";
import type { CompanyUnitKind, PlacementKind } from "@/models/placement";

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

/** What a unit's file can hold besides the unit. */
const EXPORT_FLAGS: Record<CompanyUnitKind, string[]> = {
  departments: ["includeSubNodes", "includePeople"],
  teams: ["includePeople"],
  offices: [],
  "legal-entities": [],
};

/** The GET of `/api/…/[id]/export`. */
export const unitExportRoute = (kind: CompanyUnitKind) =>
  apiRequestWrapper(async (req: Request, context: RouteContext) => {
    const { id } = await context.params;
    const asked = new URL(req.url).searchParams;
    const flags = Object.fromEntries(EXPORT_FLAGS[kind].map((flag) => [flag, asked.get(flag) === "true"]));
    return streamBinary(await hrisPlacementService.export(kind, id, formatOf(req), flags));
  });

/** The GET of `/api/…/export`: the whole list. */
export const unitListExportRoute = (kind: "offices" | "legal-entities") =>
  apiRequestWrapper(async (req: Request) => streamBinary(await hrisPlacementService.export(kind, null, formatOf(req))));
