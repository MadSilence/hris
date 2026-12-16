"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file (a `const` compiles
// and fails at request time), so each body calls `run`.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type { HandbookPageView, JoinerPage } from "@/models/lifecycle";
import type { FileAnswer } from "@/models/forms";

async function run<T>(context: string, body: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await body() };
  } catch (error) {
    return toActionError(error, context);
  }
}

/*
 * The joiner's link page. Nobody is signed in: the token is the credential, the backend re-resolves it on every call,
 * and nothing here adds a check of its own.
 */
export async function joinerCompleteAction(input: { token: string; taskId: string }): Promise<ActionResult<JoinerPage>> {
  return run("joinerCompleteAction", () => hrisApiLifecycleService.preboardingComplete(input.token, input.taskId));
}

export async function joinerFieldsAction(
  input: { token: string; taskId: string; values: Record<string, unknown> },
): Promise<ActionResult<JoinerPage>> {
  return run("joinerFieldsAction", () => hrisApiLifecycleService.preboardingFields(input.token, input.taskId, input.values));
}

export async function joinerDocumentAction(form: FormData): Promise<ActionResult<JoinerPage>> {
  return run("joinerDocumentAction", async () => {
    const token = String(form.get("token") ?? "");
    const taskId = String(form.get("taskId") ?? "");
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("No file was attached.");
    return hrisApiLifecycleService.preboardingDocument(token, taskId, file);
  });
}

/** A file given as an answer to one of the joiner's questionnaires; Submit names it afterwards. */
export async function joinerFormFileAction(form: FormData): Promise<ActionResult<FileAnswer>> {
  return run("joinerFormFileAction", async () => {
    const token = String(form.get("token") ?? "");
    const taskId = String(form.get("taskId") ?? "");
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("No file was attached.");
    return hrisApiLifecycleService.preboardingFormFile(token, taskId, file);
  });
}

export async function joinerAnswerAction(
  input: { token: string; taskId: string; answers: Record<string, unknown> },
): Promise<ActionResult<JoinerPage>> {
  return run("joinerAnswerAction", () => hrisApiLifecycleService.preboardingAnswer(input.token, input.taskId, input.answers));
}

/**
 * A handbook page one of the joiner's tasks names. A read, but an action: the page has no session, so there is no
 * route handler to go through, and the token must travel in a body.
 */
export async function joinerHandbookPageAction(input: { token: string; pageId: string }): Promise<ActionResult<HandbookPageView>> {
  return run("joinerHandbookPageAction", () => hrisApiLifecycleService.preboardingHandbookPage(input.token, input.pageId));
}
