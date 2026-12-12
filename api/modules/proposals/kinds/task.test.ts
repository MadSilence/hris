import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { summaryInEnglish } from "../english";
import { taskKind } from "./task";

jest.mock("@/api/modules/lifecycle/services", () => ({ hrisApiLifecycleService: { createTask: jest.fn() } }));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({ hrisApiUsersService: { getUser: jest.fn() } }));

const getUser = hrisApiUsersService.getUser as jest.Mock;
const createTask = hrisApiLifecycleService.createTask as jest.Mock;

describe("propose_task", () => {
  beforeEach(() => {
    getUser.mockImplementation(async (id: string) => ({ id, firstName: id === "u1" ? "Ben" : "Ann", lastName: "Lee" }));
  });

  it("shows whom it is about, who does it and when it is due", async () => {
    const preview = await taskKind.preview({ title: " Send the laptop ", personId: "u1", dueDate: "2026-12-14" });
    expect(summaryInEnglish(preview)).toEqual({
      title: "Create the task “Send the laptop”",
      changes: [
        { name: "About", from: "", to: "Ben Lee" },
        { name: "Who does it", from: "", to: "You" },
        { name: "Due", from: "", to: "2026-12-14" },
      ],
      warnings: [],
    });
    expect(preview.blocked).toBeUndefined();
  });

  it("refuses a task without a title, and creates through the Tasks page's own create", async () => {
    expect((await taskKind.preview({ title: "  ", personId: "u1", dueDate: "2026-12-14" })).blocked).toBeTruthy();
    await taskKind.apply({ title: " Badge ", personId: "u1", assigneeId: "u2", dueDate: "2026-12-14" });
    expect(createTask).toHaveBeenCalledWith({ title: "Badge", subjectUserId: "u1", assigneeUserId: "u2", dueDate: "2026-12-14" });
  });
});
