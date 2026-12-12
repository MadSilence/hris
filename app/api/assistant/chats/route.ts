import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { assistantChats } from "@/api/modules/assistant";

/** The person's chats and folders, for the Chat screen and the panel. */
export const GET = apiRequestWrapper(async () => Response.json(await assistantChats.state()));
