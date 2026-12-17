import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiPublicProfileService } from "@/api/modules/publicProfile/services";

const textOf = (value: string | null): string | null => {
  const text = value?.trim() ?? "";
  return text ? text.slice(0, 100) : null;
};

/** Cities to be based in, with their country and time zone. */
export const GET = apiRequestWrapper(async (req: Request) => {
  const params = new URL(req.url).searchParams;
  const limit = Number(params.get("limit"));
  return NextResponse.json(
    await hrisApiPublicProfileService.cities(textOf(params.get("query")), Number.isFinite(limit) && limit > 0 ? limit : null),
  );
});
