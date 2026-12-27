"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file (a `const` compiles
// and fails at request time), so each body calls `run`.

import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type {
  CreateTaskRequest,
  LifecycleFile,
  LinkPage,
  ProcessLinkPage,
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

// Templates
export async function saveTemplateAction(input: { id: string | null; body: TemplateWrite }): Promise<ActionResult<Template>> {
  return runAction("saveTemplateAction", () => hrisApiLifecycleService.saveTemplate(input.id, input.body));
}
export async function archiveTemplateAction(id: string): Promise<ActionResult<void>> {
  return runAction("archiveTemplateAction", () => hrisApiLifecycleService.archiveTemplate(id));
}
export async function unarchiveTemplateAction(id: string): Promise<ActionResult<void>> {
  return runAction("unarchiveTemplateAction", () => hrisApiLifecycleService.unarchiveTemplate(id));
}
export async function deleteTemplateAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteTemplateAction", () => hrisApiLifecycleService.deleteTemplate(id));
}
export async function duplicateTemplateAction(id: string): Promise<ActionResult<Template>> {
  return runAction("duplicateTemplateAction", () => hrisApiLifecycleService.duplicateTemplate(id));
}
export async function createTemplateFromCatalogueAction(key: string): Promise<ActionResult<Template>> {
  return runAction("createTemplateFromCatalogueAction", () => hrisApiLifecycleService.createFromCatalogue(key));
}

// Starting a process. The preview writes nothing; it is a POST because it carries the edited summary.
export async function previewStartAction(input: { userId: string; body: StartProcessRequest }): Promise<ActionResult<StartPreview>> {
  return runAction("previewStartAction", () => hrisApiLifecycleService.previewStart(input.userId, input.body));
}
export async function startProcessAction(input: { userId: string; body: StartProcessRequest }): Promise<ActionResult<Process>> {
  return runAction("startProcessAction", () => hrisApiLifecycleService.start(input.userId, input.body));
}

// Running a process
export async function closeProcessAction(input: { id: string; outcome: ProcessStatus }): Promise<ActionResult<Process>> {
  return runAction("closeProcessAction", () => hrisApiLifecycleService.close(input.id, input.outcome));
}
// Editing a running process
export async function addProcessTaskAction(input: { id: string; body: TaskAddRequest }): Promise<ActionResult<Process>> {
  return runAction("addProcessTaskAction", () => hrisApiLifecycleService.addProcessTask(input.id, input.body));
}
export async function updateProcessTaskAction(
  input: { id: string; taskId: string; body: TaskUpdateRequest },
): Promise<ActionResult<Process>> {
  return runAction("updateProcessTaskAction", () => hrisApiLifecycleService.updateProcessTask(input.id, input.taskId, input.body));
}
export async function changeProcessManagerAction(input: { id: string; managerUserId: string }): Promise<ActionResult<Process>> {
  return runAction("changeProcessManagerAction", () => hrisApiLifecycleService.changeManager(input.id, input.managerUserId));
}
export async function changeProcessMentorAction(input: { id: string; mentorUserId: string | null }): Promise<ActionResult<Process>> {
  return runAction("changeProcessMentorAction", () => hrisApiLifecycleService.changeMentor(input.id, input.mentorUserId));
}
export async function keepProcessDatesAction(id: string): Promise<ActionResult<Process>> {
  return runAction("keepProcessDatesAction", () => hrisApiLifecycleService.keepDates(id));
}
export async function moveProcessTasksAction(id: string): Promise<ActionResult<Process>> {
  return runAction("moveProcessTasksAction", () => hrisApiLifecycleService.moveTasks(id));
}
export async function pickLeaverTasksAction(
  input: { id: string; fromUserId: string; toUserId: string },
): Promise<ActionResult<Process>> {
  return runAction("pickLeaverTasksAction", () => hrisApiLifecycleService.pickLeaverTasks(input.id, input.fromUserId, input.toUserId));
}
export async function updateProcessLinkPageAction(input: { id: string; page: LinkPage }): Promise<ActionResult<ProcessLinkPage>> {
  return runAction("updateProcessLinkPageAction", () => hrisApiLifecycleService.updateProcessLinkPage(input.id, input.page));
}
export async function copyJoinerLinkAction(id: string): Promise<ActionResult<{ url: string }>> {
  return runAction("copyJoinerLinkAction", () => hrisApiLifecycleService.copyLink(id));
}
export async function reissuePreboardingLinkAction(id: string): Promise<ActionResult<Process>> {
  return runAction("reissuePreboardingLinkAction", () => hrisApiLifecycleService.reissueLink(id));
}
export async function revokePreboardingLinkAction(id: string): Promise<ActionResult<Process>> {
  return runAction("revokePreboardingLinkAction", () => hrisApiLifecycleService.revokeLink(id));
}
export async function deleteProcessAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteProcessAction", () => hrisApiLifecycleService.deleteProcess(id));
}

// My tasks
// The Tasks tab and page
export async function createTaskAction(input: CreateTaskRequest): Promise<ActionResult<{ id: string }>> {
  return runAction("createTaskAction", () => hrisApiLifecycleService.createTask(input));
}
export async function moveTaskDueAction(input: { id: string; dueDate: string }): Promise<ActionResult<Task>> {
  return runAction("moveTaskDueAction", () => hrisApiLifecycleService.moveTaskDue(input.id, input.dueDate));
}
export async function addTaskCommentAction(input: { id: string; body: string }): Promise<ActionResult<TaskComment[]>> {
  return runAction("addTaskCommentAction", () => hrisApiLifecycleService.addTaskComment(input.id, input.body));
}

// Material: a file HR attaches to a task. Multipart, so it travels as FormData.
export async function uploadLifecycleFileAction(form: FormData): Promise<ActionResult<LifecycleFile>> {
  return runAction("uploadLifecycleFileAction", async () => {
    const file = form.get("file");
    if (!(file instanceof File)) throw new Error("No file was attached.");
    return hrisApiLifecycleService.uploadFile(file);
  });
}
