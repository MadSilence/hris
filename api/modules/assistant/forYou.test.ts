import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { hrisApiLifecycleService } from "@/api/modules/lifecycle/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { forYouToday } from "./forYou";

jest.mock("@/api/modules/timeOff/timeOffRequests/services", () => ({ hrisTimeOffRequestsService: { listAwaitingMe: jest.fn() } }));
jest.mock("@/api/modules/lifecycle/services", () => ({ hrisApiLifecycleService: { tasksPage: jest.fn() } }));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({ hrisApiUsersService: { getUser: jest.fn() } }));

const awaiting = hrisTimeOffRequestsService.listAwaitingMe as jest.Mock;
const tasksPage = hrisApiLifecycleService.tasksPage as jest.Mock;
const getUser = hrisApiUsersService.getUser as jest.Mock;

const task = (title: string, dueDate: string | null, dueReached: boolean, status = "OPEN") => ({ title, dueDate, dueReached, status });

describe("For you today", () => {
  beforeEach(() => {
    getUser.mockImplementation(async (id: string) => ({ firstName: id.toUpperCase(), lastName: "Lee" }));
  });

  it("says what waits on the person, at most three, the requests first", async () => {
    awaiting.mockResolvedValue([{ userId: "a" }, { userId: "b" }, { userId: "a" }]);
    tasksPage.mockResolvedValue({
      tasks: [
        task("Sign the handbook", "2026-12-01", true),
        task("Old, done", "2026-11-01", true, "DONE"),
        task("Laptop", "2026-12-20", false),
        task("Badge", "2026-12-15", false),
        task("No date", null, false),
      ],
    });
    expect(await forYouToday()).toEqual([
      { kind: "approvals", count: 3, names: ["A Lee", "B Lee"] },
      { kind: "overdue", count: 1, first: "Sign the handbook" },
      { kind: "nextDue", title: "Badge", date: "2026-12-15" },
    ]);
  });

  it("says nothing of a source that has nothing, or that fails", async () => {
    awaiting.mockRejectedValue(new Error("forbidden"));
    tasksPage.mockResolvedValue({ tasks: [task("Laptop", "2026-12-20", false)] });
    expect(await forYouToday()).toEqual([{ kind: "nextDue", title: "Laptop", date: "2026-12-20" }]);
  });
});
