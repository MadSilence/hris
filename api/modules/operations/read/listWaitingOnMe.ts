import { hrisNotificationsService } from "@/api/modules/notifications/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { displayName } from "@/models/user/personName";
import { cut, LIST_LIMIT, NOT_VISIBLE, type Operation } from "../operation";
import { requestView } from "./listTimeOffRequests";
import { policyNames, taskTitle } from "./names";

/** Everything the inbox's Waiting on you holds, so the count said here is the count on the screen. */
export const listWaitingOnMe: Operation = {
  name: "list_waiting_on_me",
  description:
    "Lists everything waiting for you, as the inbox's Waiting on you does: time-off requests to decide, tasks, documents to sign, handbook pages to read and agree to, days with no hours logged, fields of your own profile still to fill in, and colleagues' changes of their own profiles to approve (which fields, never the values; they are decided on Home or on the profile). total counts them all. Use it for \"what do I have to do?\" or \"what is waiting for me?\"; for one kind alone, list_requests_awaiting_me and list_my_tasks say more.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "switched",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const [waiting, policy] = await Promise.all([hrisNotificationsService.waitingOnMe(), policyNames()]);
    const ids = [...new Set(waiting.requests.slice(0, LIST_LIMIT).map((r) => r.userId))];
    const people = new Map(
      await Promise.all(ids.map(async (id) => [id, await hrisApiUsersService.getUser(id).then(displayName, () => NOT_VISIBLE)] as const)),
    );
    return {
      total: waiting.count,
      timeOffRequests: cut(waiting.requests.map((r) => ({ ...requestView(r, policy), personName: people.get(r.userId) ?? NOT_VISIBLE }))),
      tasks: cut(waiting.tasks.map((t) => ({ id: t.id, title: taskTitle(t), about: t.subject?.name ?? null, dueDate: t.dueDate }))),
      documentsToSign: cut(waiting.envelopes.map((e) => ({ title: e.title, sentBy: e.sentByName ?? null, dueOn: e.expiresAt, link: `/documents/sign/${e.id}` }))),
      pagesToAgree: cut(waiting.agreements.map((a) => ({ title: a.title, dueOn: a.dueOn, overdue: a.overdue, link: `/hub/handbook/${a.pageId}` }))),
      daysWithNoHours: waiting.hours?.days ?? [],
      profileFieldsToFillIn: waiting.profileFields?.length ?? 0,
      profileChangesToApprove: cut((waiting.profileChanges ?? []).map((c) => ({
        personName: c.person.name, fields: c.fields.map((f) => f.label), link: `/organization/people/${c.person.id}/personal`,
      }))),
    };
  },
};
