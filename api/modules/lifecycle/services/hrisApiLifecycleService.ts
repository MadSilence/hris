import { hrisApiLifecycleClient } from "@/api/modules/lifecycle/clients/hrisApiLifecycleClient";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type { FileAnswer } from "@/models/forms";
import type {
  CompletedTasksPage,
  CreateTaskRequest,
  PersonTasks,
  ProcessStatus,
  Ref,
  Task,
  TaskPersonFacet,
  TasksPage,
  TasksView,
  ProcessType,
  StartProcessRequest,
  TaskAddRequest,
  TaskUpdateRequest,
  TemplateWrite,
} from "@/models/lifecycle";

/** A person's photo as a URL the page can load — the backend sends its own path (as the signing service does). */
const withPhoto = <T extends Ref | TaskPersonFacet | null | undefined>(ref: T): T =>
  ref && ref.avatarUrl ? { ...ref, avatarUrl: resolveBackendAssetUrl(ref.avatarUrl) } : ref;

const taskWithPhotos = (task: Task): Task => ({
  ...task,
  subject: withPhoto(task.subject),
  assignee: withPhoto(task.assignee),
  completedBy: withPhoto(task.completedBy),
  requestedBy: withPhoto(task.requestedBy),
});

const completedWithPhotos = (page: CompletedTasksPage): CompletedTasksPage => ({ ...page, items: page.items.map(taskWithPhotos) });

/** The seam for lifecycle processes: every transport — route handler, action, RSC — calls this. */
export class HrisApiLifecycleService {
  listTemplates = (type?: ProcessType | null) => hrisApiLifecycleClient.listTemplates(type);
  getTemplate = (id: string) => hrisApiLifecycleClient.getTemplate(id);
  saveTemplate = (id: string | null, body: TemplateWrite) =>
    id ? hrisApiLifecycleClient.updateTemplate(id, body) : hrisApiLifecycleClient.createTemplate(body);
  archiveTemplate = (id: string) => hrisApiLifecycleClient.archiveTemplate(id);
  unarchiveTemplate = (id: string) => hrisApiLifecycleClient.unarchiveTemplate(id);
  deleteTemplate = (id: string) => hrisApiLifecycleClient.deleteTemplate(id);

  listProcesses = (args: { archived?: boolean; userId?: string | null }) => hrisApiLifecycleClient.listProcesses(args);
  getProcess = (id: string) => hrisApiLifecycleClient.getProcess(id);
  previewStart = (userId: string, body: StartProcessRequest) => hrisApiLifecycleClient.previewStart(userId, body);
  start = (userId: string, body: StartProcessRequest) => hrisApiLifecycleClient.start(userId, body);
  close = (id: string, outcome: ProcessStatus) => hrisApiLifecycleClient.close(id, outcome);
  completeProcessTask = (id: string, taskId: string, documentId?: string | null) =>
    hrisApiLifecycleClient.completeProcessTask(id, taskId, documentId);
  addProcessTask = (id: string, body: TaskAddRequest) => hrisApiLifecycleClient.addProcessTask(id, body);
  updateProcessTask = (id: string, taskId: string, body: TaskUpdateRequest) =>
    hrisApiLifecycleClient.updateProcessTask(id, taskId, body);
  cancelProcessTask = (id: string, taskId: string) => hrisApiLifecycleClient.cancelProcessTask(id, taskId);
  changeManager = (id: string, managerUserId: string) => hrisApiLifecycleClient.changeManager(id, managerUserId);
  rebase = (id: string) => hrisApiLifecycleClient.rebase(id);
  reissueLink = (id: string) => hrisApiLifecycleClient.reissueLink(id);
  revokeLink = (id: string) => hrisApiLifecycleClient.revokeLink(id);
  archiveProcess = (id: string) => hrisApiLifecycleClient.archiveProcess(id);
  unarchiveProcess = (id: string) => hrisApiLifecycleClient.unarchiveProcess(id);
  deleteImpact = (id: string) => hrisApiLifecycleClient.deleteImpact(id);
  deleteProcess = (id: string) => hrisApiLifecycleClient.deleteProcess(id);

  myTasks = (includeDone: boolean) => hrisApiLifecycleClient.myTasks(includeDone);
  completeMyTask = (id: string, documentId?: string | null) => hrisApiLifecycleClient.completeMyTask(id, documentId);
  /** The profile's Tasks tab, the header's process slot and the sidebar page. */
  personTasks = async (userId: string, assignee?: string | null): Promise<PersonTasks> => {
    const res = await hrisApiLifecycleClient.personTasks(userId, assignee);
    return { ...res, tasks: res.tasks.map(taskWithPhotos), assignees: res.assignees.map(withPhoto) };
  };
  personCompletedTasks = async (userId: string, args: { assignee?: string | null; page?: number; size?: number }) =>
    completedWithPhotos(await hrisApiLifecycleClient.personCompletedTasks(userId, args));
  processSummary = (userId: string) => hrisApiLifecycleClient.processSummary(userId);
  tasksPage = async (args: { view: TasksView; person?: string | null; assignee?: string | null }): Promise<TasksPage> => {
    const res = await hrisApiLifecycleClient.tasksPage(args);
    return { ...res, tasks: res.tasks.map(taskWithPhotos), people: res.people.map(withPhoto), assignees: res.assignees.map(withPhoto) };
  };
  completedTasks = async (args: { view: TasksView; person?: string | null; assignee?: string | null; page?: number; size?: number }) =>
    completedWithPhotos(await hrisApiLifecycleClient.completedTasks(args));
  createTask = (body: CreateTaskRequest) => hrisApiLifecycleClient.createTask(body);
  moveTaskDue = async (id: string, dueDate: string) => taskWithPhotos(await hrisApiLifecycleClient.moveTaskDue(id, dueDate));
  taskComments = (id: string) => hrisApiLifecycleClient.taskComments(id);
  addTaskComment = (id: string, body: string) => hrisApiLifecycleClient.addTaskComment(id, body);

  uploadFile = (file: File) => hrisApiLifecycleClient.uploadFile(file);
  downloadFile = (id: string) => hrisApiLifecycleClient.downloadFile(id);

  preboardingView = (token: string) => hrisApiLifecycleClient.preboardingView(token);
  preboardingComplete = (token: string, taskId: string) => hrisApiLifecycleClient.preboardingComplete(token, taskId);
  preboardingFields = (token: string, taskId: string, values: Record<string, unknown>) =>
    hrisApiLifecycleClient.preboardingFields(token, taskId, values);
  preboardingDocument = (token: string, taskId: string, file: File) =>
    hrisApiLifecycleClient.preboardingDocument(token, taskId, file);
  preboardingFormFile = async (token: string, taskId: string, file: File): Promise<FileAnswer> => {
    const f = await hrisApiLifecycleClient.preboardingFormFile(token, taskId, file);
    return { fileId: f.id, name: f.name, size: f.size };
  };
  preboardingForm = (token: string, taskId: string) => hrisApiLifecycleClient.preboardingForm(token, taskId);
  preboardingAnswer = (token: string, taskId: string, answers: Record<string, unknown>) =>
    hrisApiLifecycleClient.preboardingAnswer(token, taskId, answers);
  preboardingComments = (token: string, taskId: string) => hrisApiLifecycleClient.preboardingComments(token, taskId);
  preboardingComment = (token: string, taskId: string, body: string) =>
    hrisApiLifecycleClient.preboardingComment(token, taskId, body);
  preboardingFile = (token: string, fileId: string) => hrisApiLifecycleClient.preboardingFile(token, fileId);
}

export const hrisApiLifecycleService = new HrisApiLifecycleService();
