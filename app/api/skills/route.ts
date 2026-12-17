import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { hrisApiPublicProfileService } from "@/api/modules/publicProfile/services";

const textOf = (value: string | null): string | null => {
  const text = value?.trim() ?? "";
  return text ? text.slice(0, 100) : null;
};

/** The company's skills, with how many people the reader may see have each. */
export const GET = apiRequestWrapper(async (req: Request) => {
  const params = new URL(req.url).searchParams;
  const limit = Number(params.get("limit"));
  return NextResponse.json(
    await hrisApiPublicProfileService.skills(textOf(params.get("query")), Number.isFinite(limit) && limit > 0 ? limit : null),
  );
});
