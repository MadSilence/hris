"use server";

import { hrisApiHomeService } from "@/api/modules/home/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function welcomedBackAction(lastDay: string): Promise<ActionResult<void>> {
  return runAction("welcomedBackAction", () => hrisApiHomeService.welcomedBack(lastDay));
}

export async function toldFirstTimeOffAction(): Promise<ActionResult<void>> {
  return runAction("toldFirstTimeOffAction", () => hrisApiHomeService.toldFirstTimeOff());
}
