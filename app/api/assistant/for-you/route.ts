import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { forYouToday } from "@/api/modules/assistant";

/** "For you today" on the Chat screen's start: at most three things that wait on the person. */
export const GET = apiRequestWrapper(async () => Response.json({ cards: await forYouToday() }));
