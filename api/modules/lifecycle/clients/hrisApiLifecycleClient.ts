import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  CatalogueTemplate,
  CompletedTasksPage,
  CreateTaskRequest,
  LifecycleFile,
  PersonProcessSummary,
  PersonTasks,
  TasksPage,
  TasksView,
  HandbookPageView,
  JoinerForm,
  JoinerPage,
  MyProcess,
  TaskAddRequest,
  TaskComment,
  TaskResult,
  TaskUpdateRequest,
  Process,
  ProcessDeleteImpact,
  ProcessStatus,
  ProcessSummary,
  ProcessType,
  StartPreview,
  StartProcessRequest,
  Task,
  Template,
  TemplateSummary,
  TemplateWrite,
} from "@/models/lifecycle";

/** `?a=1&b=2` from the arguments that are set; "" when none is. */
const query = (args: Record<string, string | number | null | undefined>): string => {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(args)) {
    if (value !== null && value !== undefined && value !== "") q.set(key, String(value));
  }
  const qs = q.toString();
  return qs ? `?${qs}` : "";
};

/** Backend URLs for templates, processes, tasks and the joiner's link page. No logic. */
export class HrisApiLifecycleClient {
  // templates
  listTemplates(type?: ProcessType | null) {
    return hrisApiClient.get<TemplateSummary[]>(`/lifecycle/templates${type ? `?type=${type}` : ""}`);
  }
  getTemplate(id: string) {
    return hrisApiClient.get<Template>(`/lifecycle/templates/${id}`);
  }
  createTemplate(body: TemplateWrite) {
    return hrisApiClient.post<Template>("/lifecycle/templates", body as unknown as Record<string, unknown>);
  }
  updateTemplate(id: string, body: TemplateWrite) {
    return hrisApiClient.put<Template>(`/lifecycle/templates/${id}`, body as unknown as Record<string, unknown>);
  }
  archiveTemplate(id: string) {
    return hrisApiClient.post<void>(`/lifecycle/templates/${id}/archive`);
  }
  unarchiveTemplate(id: string) {
    return hrisApiClient.post<void>(`/lifecycle/templates/${id}/unarchive`);
  }
  deleteTemplate(id: string) {
    return hrisApiClient.post<void>(`/lifecycle/templates/${id}/delete`);
  }
  duplicateTemplate(id: string) {
    return hrisApiClient.post<Template>(`/lifecycle/templates/${id}/duplicate`);
  }
  catalogue() {
    return hrisApiClient.get<CatalogueTemplate[]>("/lifecycle/templates/catalogue");
  }
  createFromCatalogue(key: string) {
    return hrisApiClient.post<Template>(`/lifecycle/templates/catalogue/${encodeURIComponent(key)}`);
  }

  // processes
  listProcesses(args: { finished?: boolean; userId?: string | null }) {
    const q = new URLSearchParams();
    // Sent both ways: with no value the server answers every process, finished ones included.
    if (args.finished !== undefined) q.set("finished", String(args.finished));
    if (args.userId) q.set("userId", args.userId);
    const qs = q.toString();
    return hrisApiClient.get<ProcessSummary[]>(`/lifecycle/processes${qs ? `?${qs}` : ""}`);
  }
  getProcess(id: string) {
    return hrisApiClient.get<Process>(`/lifecycle/processes/${id}`);
  }
  previewStart(userId: string, body: StartProcessRequest) {
    return hrisApiClient.post<StartPreview>(`/lifecycle/users/${userId}/processes/preview`, body as unknown as Record<string, unknown>);
  }
  start(userId: string, body: StartProcessRequest) {
    return hrisApiClient.post<Process>(`/lifecycle/users/${userId}/processes`, body as unknown as Record<string, unknown>);
  }
  close(id: string, outcome: ProcessStatus) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/close`, { outcome });
  }
  completeProcessTask(id: string, taskId: string, documentId?: string | null) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/tasks/${taskId}/complete`, { documentId: documentId ?? null });
  }
  addProcessTask(id: string, body: TaskAddRequest) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/tasks`, body as unknown as Record<string, unknown>);
  }
  updateProcessTask(id: string, taskId: string, body: TaskUpdateRequest) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/tasks/${taskId}`, body as unknown as Record<string, unknown>);
  }
  changeManager(id: string, managerUserId: string) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/manager`, { managerUserId });
  }
  changeMentor(id: string, mentorUserId: string | null) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/mentor`, { mentorUserId });
  }
  /** The person's date moved: the process takes it and no task moves. */
  keepDates(id: string) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/keep-dates`);
  }
  /** The person's date moved: the open tasks move with it. */
  moveTasks(id: string) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/move-tasks`);
  }
  /** Every open task of somebody who has left, in this process, to one person. */
  pickLeaverTasks(id: string, fromUserId: string, toUserId: string) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/leaver-tasks`, { fromUserId, toUserId });
  }
  /** A fresh link, shown once; the one sent before stops working. */
  copyLink(id: string) {
    return hrisApiClient.post<{ url: string }>(`/lifecycle/processes/${id}/link/copy`);
  }
  /** The joiner's page as they see it, read-only. */
  linkPreview(id: string) {
    return hrisApiClient.get<JoinerPage>(`/lifecycle/processes/${id}/link/preview`);
  }
  reissueLink(id: string) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/link/reissue`);
  }
  revokeLink(id: string) {
    return hrisApiClient.post<Process>(`/lifecycle/processes/${id}/link/revoke`);
  }
  deleteImpact(id: string) {
    return hrisApiClient.get<ProcessDeleteImpact>(`/lifecycle/processes/${id}/delete-impact`);
  }
  deleteProcess(id: string) {
    return hrisApiClient.post<void>(`/lifecycle/processes/${id}/delete`);
  }

  // tasks
  myTasks(includeDone: boolean) {
    return hrisApiClient.get<Task[]>(`/tasks/mine${includeDone ? "?includeDone=true" : ""}`);
  }
  completeMyTask(id: string, documentId?: string | null) {
    return hrisApiClient.post<Task>(`/tasks/${id}/complete`, { documentId: documentId ?? null });
  }
  /** The profile's Tasks tab. */
  personTasks(userId: string, assignee?: string | null) {
    return hrisApiClient.get<PersonTasks>(`/users/${userId}/tasks${query({ assignee })}`);
  }
  personCompletedTasks(userId: string, args: { assignee?: string | null; page?: number; size?: number }) {
    return hrisApiClient.get<CompletedTasksPage>(`/users/${userId}/tasks/completed${query(args)}`);
  }
  processSummary(userId: string) {
    return hrisApiClient.get<PersonProcessSummary[]>(`/users/${userId}/process-summary`);
  }
  /** The sidebar page. */
  tasksPage(args: { view: TasksView; person?: string | null; assignee?: string | null }) {
    return hrisApiClient.get<TasksPage>(`/tasks${query(args)}`);
  }
  completedTasks(args: { view: TasksView; person?: string | null; assignee?: string | null; page?: number; size?: number }) {
    return hrisApiClient.get<CompletedTasksPage>(`/tasks/completed${query(args)}`);
  }
  createTask(body: CreateTaskRequest) {
    return hrisApiClient.post<{ id: string }>("/tasks/create", body as unknown as Record<string, unknown>);
  }
  taskResult(id: string) {
    return hrisApiClient.get<TaskResult>(`/tasks/${id}/result`);
  }
  moveTaskDue(id: string, dueDate: string) {
    return hrisApiClient.patch<Task>(`/tasks/${id}/due`, { dueDate });
  }
  taskComments(id: string) {
    return hrisApiClient.get<TaskComment[]>(`/tasks/${id}/comments`);
  }
  addTaskComment(id: string, body: string) {
    return hrisApiClient.post<TaskComment[]>(`/tasks/${id}/comments`, { body });
  }

  // material and answers
  uploadFile(file: File) {
    const form = new FormData();
    form.append("file", file);
    return hrisApiClient.postForm<LifecycleFile>("/lifecycle/files", form);
  }
  downloadFile(id: string): Promise<Response> {
    return hrisApiClient.fetch(`/lifecycle/files/${id}/download`, "*/*");
  }

  // the joiner's link page — unauthenticated; the token is the credential and travels in the body
  preboardingView(token: string) {
    return hrisApiClient.post<JoinerPage>("/public/preboarding/view", { token });
  }
  preboardingComplete(token: string, taskId: string) {
    return hrisApiClient.post<JoinerPage>(`/public/preboarding/tasks/${taskId}/complete`, { token });
  }
  preboardingFields(token: string, taskId: string, values: Record<string, unknown>) {
    return hrisApiClient.post<JoinerPage>(`/public/preboarding/tasks/${taskId}/fields`, { token, values });
  }
  preboardingDocument(token: string, taskId: string, file: File) {
    const form = new FormData();
    form.append("token", token);
    form.append("file", file);
    return hrisApiClient.postForm<JoinerPage>(`/public/preboarding/tasks/${taskId}/document`, form);
  }
  preboardingFormFile(token: string, taskId: string, file: File) {
    const form = new FormData();
    form.append("token", token);
    form.append("file", file);
    return hrisApiClient.postForm<{ id: string; name: string; size: number }>(
      `/public/preboarding/tasks/${taskId}/questionnaire/files`, form);
  }
  preboardingForm(token: string, taskId: string) {
    return hrisApiClient.post<JoinerForm>(`/public/preboarding/tasks/${taskId}/questionnaire/view`, { token });
  }
  preboardingAnswer(token: string, taskId: string, answers: Record<string, unknown>) {
    return hrisApiClient.post<JoinerPage>(`/public/preboarding/tasks/${taskId}/questionnaire`, { token, answers });
  }
  preboardingHandbookPage(token: string, pageId: string) {
    return hrisApiClient.post<HandbookPageView>(`/public/preboarding/pages/${pageId}`, { token });
  }
  preboardingHandbookImage(token: string, pageId: string, fileId: string): Promise<Response> {
    return hrisApiClient.postForBinary(`/public/preboarding/pages/${pageId}/files/${fileId}`, { token });
  }
  preboardingFile(token: string, fileId: string): Promise<Response> {
    return hrisApiClient.postForBinary(`/public/preboarding/files/${fileId}`, { token });
  }

  // HR's read-only look at a joiner's link page, through the process, in HR's own session
  linkPreviewPage(processId: string, pageId: string) {
    return hrisApiClient.get<HandbookPageView>(`/lifecycle/processes/${processId}/link/preview/pages/${pageId}`);
  }
  linkPreviewImage(processId: string, pageId: string, fileId: string): Promise<Response> {
    return hrisApiClient.fetch(`/lifecycle/processes/${processId}/link/preview/pages/${pageId}/files/${fileId}`, "*/*");
  }

  /** The running process the signed-in person is about; undefined (204) when there is none. */
  myProcess() {
    return hrisApiClient.get<MyProcess | undefined>("/lifecycle/my-process");
  }
}

export const hrisApiLifecycleClient = new HrisApiLifecycleClient();
