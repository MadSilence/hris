import { hrisApiLifecycleClient } from "@/api/modules/lifecycle/clients/hrisApiLifecycleClient";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type { FileAnswer } from "@/models/forms";
import type {
  CompletedTasksPage,
  CreateTaskRequest,
  LinkPage,
  LinkPagePerson,
  MyProcess,
  PersonTasks,
  Process,
  ProcessLinkPage,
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
  Template,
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

const facesWithPhotos = <T extends LinkPagePerson>(people: T[]): T[] =>
  people.map((p) => ({ ...p, avatarUrl: p.avatarUrl ? resolveBackendAssetUrl(p.avatarUrl) ?? null : null }));

const templateWithPhotos = (template: Template): Template =>
  template.linkPage ? { ...template, linkPage: { ...template.linkPage, people: facesWithPhotos(template.linkPage.people) } } : template;

const linkPageWithPhotos = (page: ProcessLinkPage): ProcessLinkPage => ({
  ...page,
  signedBy: page.signedBy ? facesWithPhotos([page.signedBy])[0] : null,
  people: facesWithPhotos(page.people),
});

const processWithPhotos = (process: Process): Process => ({
  ...process,
  target: withPhoto(process.target),
  manager: withPhoto(process.manager),
  mentor: withPhoto(process.mentor),
  tasks: process.tasks.map(taskWithPhotos),
});

/** A process from any call that answers one, with its people's photos as URLs. */
const photos = async (call: Promise<Process>): Promise<Process> => processWithPhotos(await call);

/** The seam for lifecycle processes: every transport — route handler, action, RSC — calls this. */
export class HrisApiLifecycleService {
  listTemplates = (type?: ProcessType | null) => hrisApiLifecycleClient.listTemplates(type);
  getTemplate = async (id: string) => templateWithPhotos(await hrisApiLifecycleClient.getTemplate(id));
  saveTemplate = (id: string | null, body: TemplateWrite) =>
    id ? hrisApiLifecycleClient.updateTemplate(id, body) : hrisApiLifecycleClient.createTemplate(body);
  archiveTemplate = (id: string) => hrisApiLifecycleClient.archiveTemplate(id);
  unarchiveTemplate = (id: string) => hrisApiLifecycleClient.unarchiveTemplate(id);
  deleteTemplate = (id: string) => hrisApiLifecycleClient.deleteTemplate(id);
  duplicateTemplate = (id: string) => hrisApiLifecycleClient.duplicateTemplate(id);
  catalogue = () => hrisApiLifecycleClient.catalogue();
  createFromCatalogue = (key: string) => hrisApiLifecycleClient.createFromCatalogue(key);

  listProcesses = async (args: { finished?: boolean; userId?: string | null }) =>
    (await hrisApiLifecycleClient.listProcesses(args)).map((row) => ({
      ...row,
      target: withPhoto(row.target),
      manager: withPhoto(row.manager),
      mentor: withPhoto(row.mentor),
    }));
  getProcess = (id: string) => photos(hrisApiLifecycleClient.getProcess(id));
  previewStart = (userId: string, body: StartProcessRequest) => hrisApiLifecycleClient.previewStart(userId, body);
  start = (userId: string, body: StartProcessRequest) => photos(hrisApiLifecycleClient.start(userId, body));
  close = (id: string, outcome: ProcessStatus) => photos(hrisApiLifecycleClient.close(id, outcome));
  addProcessTask = (id: string, body: TaskAddRequest) => photos(hrisApiLifecycleClient.addProcessTask(id, body));
  updateProcessTask = (id: string, taskId: string, body: TaskUpdateRequest) =>
    photos(hrisApiLifecycleClient.updateProcessTask(id, taskId, body));
  changeManager = (id: string, managerUserId: string) => photos(hrisApiLifecycleClient.changeManager(id, managerUserId));
  changeMentor = (id: string, mentorUserId: string | null) => photos(hrisApiLifecycleClient.changeMentor(id, mentorUserId));
  keepDates = (id: string) => photos(hrisApiLifecycleClient.keepDates(id));
  moveTasks = (id: string) => photos(hrisApiLifecycleClient.moveTasks(id));
  pickLeaverTasks = (id: string, fromUserId: string, toUserId: string) =>
    photos(hrisApiLifecycleClient.pickLeaverTasks(id, fromUserId, toUserId));
  reissueLink = (id: string) => photos(hrisApiLifecycleClient.reissueLink(id));
  revokeLink = (id: string) => photos(hrisApiLifecycleClient.revokeLink(id));
  copyLink = (id: string) => hrisApiLifecycleClient.copyLink(id);
  processLinkPage = async (id: string) => linkPageWithPhotos(await hrisApiLifecycleClient.processLinkPage(id));
  updateProcessLinkPage = async (id: string, page: LinkPage) => linkPageWithPhotos(await hrisApiLifecycleClient.updateProcessLinkPage(id, page));
  linkPreview = (id: string) => hrisApiLifecycleClient.linkPreview(id);
  deleteImpact = (id: string) => hrisApiLifecycleClient.deleteImpact(id);
  deleteProcess = (id: string) => hrisApiLifecycleClient.deleteProcess(id);

  myTasks = (includeDone: boolean) => hrisApiLifecycleClient.myTasks(includeDone);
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
  taskResult = (id: string) => hrisApiLifecycleClient.taskResult(id);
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
  preboardingHandbookPage = (token: string, pageId: string) => hrisApiLifecycleClient.preboardingHandbookPage(token, pageId);
  preboardingHandbookImage = (token: string, pageId: string, fileId: string) =>
    hrisApiLifecycleClient.preboardingHandbookImage(token, pageId, fileId);
  preboardingFile = (token: string, fileId: string) => hrisApiLifecycleClient.preboardingFile(token, fileId);

  linkPreviewPage = (processId: string, pageId: string) => hrisApiLifecycleClient.linkPreviewPage(processId, pageId);
  linkPreviewImage = (processId: string, pageId: string, fileId: string) =>
    hrisApiLifecycleClient.linkPreviewImage(processId, pageId, fileId);

  /** Null when no process about the person is running. Photos resolved here, like every person this service returns. */
  myProcess = async (): Promise<MyProcess | null> => {
    const mine = await hrisApiLifecycleClient.myProcess();
    if (!mine) return null;
    const photo = <P extends { avatarUrl: string | null }>(p: P | null): P | null =>
      p ? { ...p, avatarUrl: resolveBackendAssetUrl(p.avatarUrl) } : null;
    return { ...mine, manager: photo(mine.manager), mentor: photo(mine.mentor) };
  };
}

export const hrisApiLifecycleService = new HrisApiLifecycleService();
