"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { assistantChats, type SaveChat } from "@/api/modules/assistant/chats";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

export async function saveChatAction(id: string, chat: SaveChat): Promise<ActionResult<void>> {
  try {
    await assistantChats.save(id, chat);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "saveChatAction");
  }
}

export async function deleteChatAction(id: string): Promise<ActionResult<void>> {
  try {
    await assistantChats.remove(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "deleteChatAction");
  }
}

export async function deleteChatFolderAction(id: string): Promise<ActionResult<void>> {
  try {
    await assistantChats.removeFolder(id);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "deleteChatFolderAction");
  }
}

export async function saveChatFolderAction(id: string, name: string): Promise<ActionResult<void>> {
  try {
    await assistantChats.saveFolder(id, name);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "saveChatFolderAction");
  }
}
