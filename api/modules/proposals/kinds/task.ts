import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { displayName } from "@/models/user/personName";
import { phrase } from "@/models/proposals/proposalWords";
import type { ProposalKind } from "./proposalKind";

export type TaskArgs = { title: string; personId: string; assigneeId?: string; dueDate: string };

/** A to-do about one person, through the Tasks page's own create; without an assignee it is the reader's. */
export const taskKind: ProposalKind<TaskArgs> = {
  operation: "propose_task",
  preview: async ({ title, personId, assigneeId, dueDate }) => {
    const [subject, assignee] = await Promise.all([
      hrisApiUsersService.getUser(personId),
      assigneeId ? hrisApiUsersService.getUser(assigneeId) : Promise.resolve(null),
    ]);
    const clean = title.trim();
    return {
      title: phrase("title.task", { title: clean }),
      changes: [
        { name: phrase("row.about"), from: "", to: displayName(subject) },
        { name: phrase("row.assignee"), from: "", to: assignee ? displayName(assignee) : phrase("value.you") },
        { name: phrase("row.due"), from: "", to: phrase("value.date", { date: { date: dueDate } }) },
      ],
      ...(clean ? {} : { blocked: "A task needs a title." }),
      // Nothing the card shows can move under it but the people's names: a create applies what it says.
      fingerprint: JSON.stringify({ subject: subject.id, assignee: assignee?.id ?? null }),
    };
  },
  apply: ({ title, personId, assigneeId, dueDate }) =>
    hrisApiLifecycleService.createTask({ title: title.trim(), subjectUserId: personId, assigneeUserId: assigneeId ?? null, dueDate }),
};
