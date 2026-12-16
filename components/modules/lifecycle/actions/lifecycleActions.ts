"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file (a `const` compiles
// and fails at request time), so each body calls `run`.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type {
  CreateTaskRequest,
  LifecycleFile,
  Process,
  TaskAddRequest,
  TaskComment,
  TaskUpdateRequest,
  ProcessStatus,
  StartPreview,
  StartProcessRequest,
  Task,
  Template,
  TemplateWrite,
} from "@/models/lifecycle";

async function run<T>(context: string, body: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await body() };
  } catch (error) {
    return toActionError(error, context);
  }
}

// Templates
export async function saveTemplateAction(input: { id: string | null; body: TemplateWrite }): Promise<ActionResult<Template>> {
  return run("saveTemplateAction", () => hrisApiLifecycleService.saveTemplate(input.id, input.body));
}
export async function archiveTemplateAction(id: string): Promise<ActionResult<void>> {
  return run("archiveTemplateAction", () => hrisApiLifecycleService.archiveTemplate(id));
}
export async function unarchiveTemplateAction(id: string): Promise<ActionResult<void>> {
  return run("unarchiveTemplateAction", () => hrisApiLifecycleService.unarchiveTemplate(id));
}
export async function deleteTemplateAction(id: string): Promise<ActionResult<void>> {
  return run("deleteTemplateAction", () => hrisApiLifecycleService.deleteTemplate(id));
}
export async function duplicateTemplateAction(id: string): Promise<ActionResult<Template>> {
  return run("duplicateTemplateAction", () => hrisApiLifecycleService.duplicateTemplate(id));
}
export async function createTemplateFromCatalogueAction(key: string): Promise<ActionResult<Template>> {
  return run("createTemplateFromCatalogueAction", () => hrisApiLifecycleService.createFromCatalogue(key));
}

// Starting a process. The preview writes nothing; it is a POST because it carries the edited summary.
export async function previewStartAction(input: { userId: string; body: StartProcessRequest }): Promise<ActionResult<StartPreview>> {
  return run("previewStartAction", () => hrisApiLifecycleService.previewStart(input.userId, input.body));
}
export async function startProcessAction(input: { userId: string; body: StartProcessRequest }): Promise<ActionResult<Process>> {
  return run("startProcessAction", () => hrisApiLifecycleService.start(input.userId, input.body));
}

// Running a process
export async function closeProcessAction(input: { id: string; outcome: ProcessStatus }): Promise<ActionResult<Process>> {
  return run("closeProcessAction", () => hrisApiLifecycleService.close(input.id, input.outcome));
}
export async function completeProcessTaskAction(
  input: { id: string; taskId: string; documentId?: string | null },
): Promise<ActionResult<Process>> {
  return run("completeProcessTaskAction", () =>
    hrisApiLifecycleService.completeProcessTask(input.id, input.taskId, input.documentId));
}
// Editing a running process
export async function addProcessTaskAction(input: { id: string; body: TaskAddRequest }): Promise<ActionResult<Process>> {
  return run("addProcessTaskAction", () => hrisApiLifecycleService.addProcessTask(input.id, input.body));
}
export async function updateProcessTaskAction(
  input: { id: string; taskId: string; body: TaskUpdateRequest },
): Promise<ActionResult<Process>> {
  return run("updateProcessTaskAction", () => hrisApiLifecycleService.updateProcessTask(input.id, input.taskId, input.body));
}
export async function changeProcessManagerAction(input: { id: string; managerUserId: string }): Promise<ActionResult<Process>> {
  return run("changeProcessManagerAction", () => hrisApiLifecycleService.changeManager(input.id, input.managerUserId));
}
export async function changeProcessMentorAction(input: { id: string; mentorUserId: string | null }): Promise<ActionResult<Process>> {
  return run("changeProcessMentorAction", () => hrisApiLifecycleService.changeMentor(input.id, input.mentorUserId));
}
export async function keepProcessDatesAction(id: string): Promise<ActionResult<Process>> {
  return run("keepProcessDatesAction", () => hrisApiLifecycleService.keepDates(id));
}
export async function moveProcessTasksAction(id: string): Promise<ActionResult<Process>> {
  return run("moveProcessTasksAction", () => hrisApiLifecycleService.moveTasks(id));
}
export async function pickLeaverTasksAction(
  input: { id: string; fromUserId: string; toUserId: string },
): Promise<ActionResult<Process>> {
  return run("pickLeaverTasksAction", () => hrisApiLifecycleService.pickLeaverTasks(input.id, input.fromUserId, input.toUserId));
}
export async function copyJoinerLinkAction(id: string): Promise<ActionResult<{ url: string }>> {
  return run("copyJoinerLinkAction", () => hrisApiLifecycleService.copyLink(id));
}
export async function reissuePreboardingLinkAction(id: string): Promise<ActionResult<Process>> {
  return run("reissuePreboardingLinkAction", () => hrisApiLifecycleService.reissueLink(id));
}
export async function revokePreboardingLinkAction(id: string): Promise<ActionResult<Process>> {
  return run("revokePreboardingLinkAction", () => hrisApiLifecycleService.revokeLink(id));
}
export async function deleteProcessAction(id: string): Promise<ActionResult<void>> {
  return run("deleteProcessAction", () => hrisApiLifecycleService.deleteProcess(id));
}

// My tasks
export async function completeMyTaskAction(input: { id: string; documentId?: string | null }): Promise<ActionResult<Task>> {
  return run("completeMyTaskAction", () => hrisApiLifecycleService.completeMyTask(input.id, input.documentId));
}
// The Tasks tab and page
export async function createTaskAction(input: CreateTaskRequest): Promise<ActionResult<{ id: string }>> {
  return run("createTaskAction", () => hrisApiLifecycleService.createTask(input));
}
export async function moveTaskDueAction(input: { id: string; dueDate: string }): Promise<ActionResult<Task>> {
  return run("moveTaskDueAction", () => hrisApiLifecycleService.moveTaskDue(input.id, input.dueDate));
}
export async function addTaskCommentAction(input: { id: string; body: string }): Promise<ActionResult<TaskComment[]>> {
  return run("addTaskCommentAction", () => hrisApiLifecycleService.addTaskComment(input.id, input.body));
}

// Material: a file HR attaches to a task. Multipart, so it travels as FormData.
export async function uploadLifecycleFileAction(form: FormData): Promise<ActionResult<LifecycleFile>> {
  return run("uploadLifecycleFileAction", async () => {
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("No file was attached.");
    return hrisApiLifecycleService.uploadFile(file);
  });
}
