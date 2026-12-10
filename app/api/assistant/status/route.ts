import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { assistantTurns } from "@/api/modules/assistant";

/** Whether the panel shows, and the reason it does not. */
export const GET = apiRequestWrapper(async () => Response.json(await assistantTurns.status()));
