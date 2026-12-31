import { NextResponse } from "next/server";
import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";

/** A list asked while somebody types: `query`, at most a hundred characters, and `limit`; anything else is not sent on. */
export const typeahead = (read: (query: string | null, limit: number | null) => Promise<unknown>) =>
  apiRequestWrapper(async (req: Request) => {
    const params = new URL(req.url).searchParams;
    const query = params.get("query")?.trim().slice(0, 100) || null;
    const limit = Number(params.get("limit"));
    return NextResponse.json(await read(query, Number.isFinite(limit) && limit > 0 ? limit : null));
  });
