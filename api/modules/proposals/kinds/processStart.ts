import { ApiError } from "@/components/clients/exceptions";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { errorCodes } from "@/lib/errors/codes";
import type { ItemOverride, MentorTasks, ProcessType, StartPreview, StartProcessRequest } from "@/models/lifecycle";
import type { User } from "@/models/user/User";
import { displayName } from "@/models/user/personName";
import { phrase, type Words } from "@/models/proposals/proposalWords";
import type { ProposalChange, ProposalPreview } from "../dto";
import type { ProposalKind } from "./proposalKind";

export type ProcessStartArgs = {
  type: ProcessType;
  personId: string;
  templateId?: string;
  startDate?: string;
  email?: string;
  managerId?: string;
  mentorId?: string;
  mentorTasks?: MentorTasks;
  doers?: { taskId: string; personId: string }[];
};

const refused = (title: Words, blocked: string): ProposalPreview => ({ title, changes: [], blocked, fingerprint: "" });

const day = (iso: string | null | undefined) => iso?.slice(0, 10) ?? null;
const row = (key: string, to: Words, face?: User | null): ProposalChange => ({
  name: phrase(key),
  from: "",
  to,
  ...(face ? { face: { avatarUrl: face.avatarUrl ?? null } } : {}),
});

const overrides = (doers: ProcessStartArgs["doers"]): ItemOverride[] =>
  (doers ?? []).map(({ taskId, personId }) => ({ templateItemId: taskId, removed: false, assigneeKind: "SPECIFIC_USER", assigneeUserId: personId }));

/** The window's own request. A start date and an email are sent only as answers to a missing one: given otherwise, they would change the profile. */
const requestOf = (args: ProcessStartArgs, templateId: string, asks: { hireDate: boolean; email: boolean }): StartProcessRequest => ({
  type: args.type,
  templateId,
  managerUserId: args.managerId ?? null,
  hireDate: asks.hireDate ? args.startDate ?? null : null,
  email: asks.email ? args.email?.trim() || null : null,
  lastDay: null,
  mentorUserId: args.type === "ONBOARDING" ? args.mentorId ?? null : null,
  mentorTasks: args.type === "ONBOARDING" && !args.mentorId ? args.mentorTasks ?? null : null,
  items: overrides(args.doers),
  profile: null,
});

type Plan = { templateId: string; person: User; preview: StartPreview; request: StartProcessRequest };

/** The plan the window would show, or the sentence that says what stands in the way. */
const planOf = async (args: ProcessStartArgs): Promise<Plan | string> => {
  let { templateId } = args;
  if (!templateId) {
    const usable = (await hrisApiLifecycleService.listTemplates(args.type)).filter((t) => !t.archivedAt);
    if (usable.length === 0) return `There is no ${args.type.toLowerCase()} template yet. One is made on the Lifecycle page, under Templates.`;
    if (usable.length > 1) {
      return `Ask which template to use, and call again with its templateId: ${usable.map((t) => `“${t.name}” (${t.id})`).join(", ")}.`;
    }
    templateId = usable[0].id;
  }
  const ask = (asks: { hireDate: boolean; email: boolean }) => hrisApiLifecycleService.previewStart(args.personId, requestOf(args, templateId, asks));
  try {
    const [person, first] = await Promise.all([hrisApiUsersService.getUser(args.personId), ask({ hireDate: false, email: false })]);
    const asks = { hireDate: first.hireDateRequired, email: first.emailRequired };
    const preview = asks.hireDate && args.startDate ? await ask(asks) : first;
    return { templateId, person, preview, request: requestOf(args, templateId, asks) };
  } catch (error) {
    if (error instanceof ApiError && error.code === errorCodes.lifecycle.OFFBOARDING_NEEDS_TERMINATION) {
      return `Their employment has to be ended first: that is where the last working day is recorded. It is done on their profile, with End employment (/organization/people/${args.personId}); then the offboarding can start.`;
    }
    throw error;
  }
};

/** What the window asks before it starts, as questions for the chat: nothing here is guessed. */
const missing = (args: ProcessStartArgs, { person, preview }: Plan): string[] => {
  const planned = new Set(preview.tasks.map((t) => t.templateItemId));
  const picked = new Set((args.doers ?? []).map((d) => d.taskId));
  const asks: string[] = [];
  if (args.startDate && day(preview.anchorDate) !== args.startDate) {
    const what = args.type === "ONBOARDING" ? "start date" : "last working day";
    asks.push(preview.anchorDate
      ? `Their ${what} is ${day(preview.anchorDate)}; another one is set on their profile first`
      : `the ${what}`);
  } else if (preview.hireDateRequired && !args.startDate) asks.push("their start date (startDate)");
  if (preview.emailRequired && !args.email?.trim()) asks.push("the email address their link page is sent to (email)");
  if (args.email?.trim() && !preview.emailRequired && person.email && person.email.toLowerCase() !== args.email.trim().toLowerCase()) {
    asks.push("another email address is set on their profile first; theirs is already known");
  }
  if (!preview.manager) asks.push("who runs it, as they have no manager (managerId)");
  else if (preview.managerProblem) asks.push(`somebody else to run it: ${preview.manager.name} cannot (managerId)`);
  if (args.mentorId && args.type === "OFFBOARDING") asks.push("an offboarding has no mentor: leave mentorId out");
  if (preview.mentorProblem) asks.push(`another mentor: ${preview.mentor?.name ?? "this person"} cannot be one (mentorId)`);
  if (args.type === "ONBOARDING" && !args.mentorId && !args.mentorTasks && (preview.mentorTaskCount ?? 0) > 0) {
    asks.push(`who the mentor is (mentorId), or, with none, whether the mentor's ${preview.mentorTaskCount} tasks go to the manager (mentorTasks GIVE_TO_MANAGER) or are left out (LEAVE_OUT)`);
  }
  const unknown = [...picked].filter((id) => !planned.has(id));
  if (unknown.length > 0) asks.push(`doers names tasks this template does not have: ${unknown.join(", ")}`);
  const undone = preview.tasks.filter((t) => !picked.has(t.templateItemId) && (t.assigneeProblem || !t.assigneeUserId));
  if (undone.length > 0) {
    asks.push(`who does ${undone.map((t) => `“${t.title}” (taskId ${t.templateItemId})`).join(", ")} (doers)`);
  }
  return asks;
};

/** An onboarding or an offboarding, started exactly as the start window starts it. */
export const processStartKind: ProposalKind<ProcessStartArgs> = {
  operation: "propose_process_start",
  preview: async (args) => {
    const plan = await planOf(args);
    if (typeof plan === "string") return refused(phrase("title.processStart", { type: args.type, name: "" }), plan);
    const { person, preview, request, templateId } = plan;
    const title = phrase("title.processStart", { type: args.type, name: displayName(person) });
    const asks = missing(args, plan);
    if (asks.length > 0) return refused(title, `Not ready to start. Still needed from the person: ${asks.join("; ")}.`);

    const doers = await Promise.all((args.doers ?? []).map(async (d) => ({ ...d, person: await hrisApiUsersService.getUser(d.personId) })));
    const titleOf = new Map(preview.tasks.map((t) => [t.templateItemId, t.title]));
    const onboarding = args.type === "ONBOARDING";
    const sendsLink = onboarding && (person.accountStatus === "DRAFT" || person.accountStatus === "INVITED");
    const link = request.email ?? person.email ?? null;
    const changes: ProposalChange[] = [
      row("row.template", preview.templateName),
      ...(preview.anchorDate
        ? [row(onboarding ? "row.startDate" : "row.lastDay", phrase("value.date", { date: { date: day(preview.anchorDate) ?? "" } }))]
        : []),
      row(onboarding ? "row.onboardingManager" : "row.offboardingManager", preview.manager?.name ?? ""),
      ...(preview.mentor ? [row("row.mentor", preview.mentor.name ?? "")] : []),
      row("row.tasks", phrase("value.tasks", { count: preview.tasks.length })),
      ...doers.map((d) => ({ name: titleOf.get(d.taskId) ?? "", from: "", to: displayName(d.person), face: { avatarUrl: d.person.avatarUrl ?? null } })),
      ...(sendsLink && link ? [row("row.linkTo", link)] : []),
    ];
    const cannot = preview.tasks.filter((t) => t.accessProblem && t.accessProblem !== "FORM_NOT_READY" && !doers.some((d) => d.taskId === t.templateItemId));
    const unfinished = preview.tasks.filter((t) => t.accessProblem === "FORM_NOT_READY");
    return {
      title,
      changes,
      warnings: [
        ...cannot.map((t) => phrase("warning.taskNotPossible", { title: t.title, name: t.assigneeName ?? "" })),
        ...unfinished.map((t) => phrase("warning.taskFormNotReady", { title: t.title })),
        ...(preview.emptyFields?.length ? [phrase("warning.messageWaits", { count: preview.emptyFields.length })] : []),
      ],
      fingerprint: JSON.stringify({
        templateId,
        anchor: preview.anchorDate,
        manager: preview.manager?.id ?? null,
        mentor: preview.mentor?.id ?? null,
        link: sendsLink ? link : null,
        tasks: preview.tasks.map((t) => [t.templateItemId, t.title, t.assigneeUserId, t.dueDate]),
      }),
    };
  },
  apply: async (args) => {
    const plan = await planOf(args);
    if (typeof plan === "string") throw new Error("The plan went between the card's check and its start");
    const { id } = await hrisApiLifecycleService.start(args.personId, plan.request);
    return { id, link: `/processes/${id}` };
  },
};
