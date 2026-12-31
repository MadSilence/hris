import type { Notification } from "@/models/notifications";
import OpenNotificationPage from "./page";

/** `redirect` ends the render in Next by throwing; the stand-in does the same so the page stops where it would. */
class Redirected extends Error {
  constructor(readonly to: string) {
    super(`redirect ${to}`);
  }
}

const redirect = jest.fn();
const one = jest.fn();

jest.mock("next/navigation", () => ({
  redirect: (to: string) => {
    redirect(to);
    throw new Redirected(to);
  },
}));

jest.mock("@/api/modules/notifications/services", () => ({
  hrisNotificationsService: { one: (...args: unknown[]) => one(...args) },
}));

const notification = (over: Partial<Notification> = {}): Notification => ({
  id: "n-1",
  type: "TIMEOFF_APPROVAL_REQUESTED",
  category: "APPROVALS",
  params: { requesterId: "user-7", requesterName: "Anna Smith" },
  targetType: "TIME_OFF_REQUEST",
  targetId: "req-1",
  sourceType: "TIME_OFF_REQUEST",
  sourceId: "req-1",
  createdAt: "2026-11-10T08:00:00Z",
  outcome: null,
  ...over,
});

/** Opens the page and answers where it sent the reader. */
const open = async (id: string): Promise<string> => {
  try {
    await OpenNotificationPage({ params: Promise.resolve({ id }) });
  } catch (e) {
    if (e instanceof Redirected) return e.to;
    throw e;
  }
  throw new Error("the page did not redirect");
};

describe("/inbox/open/[id]", () => {
  it("opens the request an approval asks about", async () => {
    one.mockResolvedValue(notification());

    expect(await open("n-1")).toBe("/dashboard?leaveRequest=req-1");
    expect(one).toHaveBeenCalledWith("n-1");
    expect(redirect).toHaveBeenCalledTimes(1);
  });

  it("opens the tasks for a document request", async () => {
    one.mockResolvedValue(
      notification({ type: "DOCUMENT_REQUESTED", category: "DOCUMENTS", params: { title: "Passport" }, targetType: null, targetId: null }),
    );

    expect(await open("n-2")).toBe("/tasks");
  });

  it("opens the request in full over Home for an approved request", async () => {
    one.mockResolvedValue(notification({ type: "TIMEOFF_REQUEST_APPROVED" }));

    expect(await open("n-3")).toBe("/dashboard?leaveRequest=req-1");
  });

  it("opens a report somebody shared", async () => {
    one.mockResolvedValue(notification({ type: "SHARED_WITH_YOU", targetType: "REPORT", targetId: "rep-1" }));

    expect(await open("n-6")).toBe("/reports/rep-1");
  });

  it("lands in the inbox when the type has nowhere to go", async () => {
    one.mockResolvedValue(
      notification({ type: "TIMEOFF_REQUEST_APPROVED", params: {}, targetType: null, targetId: null, sourceType: null, sourceId: null }),
    );

    expect(await open("n-4")).toBe("/inbox");
  });

  it("lands in the inbox when the notification is gone or not the reader's", async () => {
    one.mockRejectedValue(new Error("404"));

    expect(await open("missing")).toBe("/inbox");
  });

  it("lands in the inbox when the read answers nothing", async () => {
    one.mockResolvedValue(null);

    expect(await open("n-5")).toBe("/inbox");
  });
});
