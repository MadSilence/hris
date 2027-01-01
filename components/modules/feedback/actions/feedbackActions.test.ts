import { sendFeedbackAction } from "@/components/modules/feedback/actions/feedbackActions";
import { hrisApiFeedbackService } from "@/api/modules/feedback/services";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { ActionStatus } from "@/components/models/ActionStatus";
import { ApiError, ValidationError } from "@/lib/errors/exceptions";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({
  hrisApiClient: { post: jest.fn() },
}));
jest.mock("next/navigation", () => ({ redirect: jest.fn() }));
jest.mock("next/headers", () => ({ headers: async () => new Headers() }));

const send = hrisApiClient.post as jest.Mock;

describe("sendFeedbackAction", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("answers with the stored feedback's id", async () => {
    send.mockResolvedValue({ id: "fb-1" });

    const result = await sendFeedbackAction({ kind: "IDEA", message: "Dark mode" });

    expect(result).toEqual({ status: ActionStatus.SUCCESS, data: { id: "fb-1" } });
  });

  it("never lets a query string or fragment leave with the route", async () => {
    send.mockResolvedValue({ id: "fb-2" });

    await sendFeedbackAction({
      kind: "PROBLEM",
      message: "Filter broke",
      context: { route: "/organization/people?f=salary#top", buildId: "b1" },
    });

    expect(send).toHaveBeenCalledWith("/feedback", {
      kind: "PROBLEM",
      message: "Filter broke",
      context: { route: "/organization/people", buildId: "b1" },
    });
  });

  it("puts an empty or too long message next to its field, in the catalogue's words", async () => {
    const backendText = "The message is required and can be at most 5,000 characters";
    send.mockRejectedValue(
      new ValidationError(backendText, {
        code: "FB00002",
        status: 400,
        fieldErrors: { message: backendText },
        params: ["5000"],
      }),
    );

    const result = await sendFeedbackAction({ kind: "QUESTION", message: "" });

    expect(result.status).toBe(ActionStatus.ERROR);
    expect(result.code).toBe("FB00002");
    expect(result.fieldErrors).toEqual({ message: "Write a message of up to 5,000 characters." });
  });

  it("says the day's limit in the dialog rather than throwing", async () => {
    send.mockRejectedValue(new ApiError("At most 20 messages a day; try again tomorrow", { code: "FB00001", status: 429 }));

    const result = await sendFeedbackAction({ kind: "PROBLEM", message: "Again" });

    expect(result).toMatchObject({
      status: ActionStatus.ERROR,
      code: "FB00001",
      errorMessage: "That’s a lot of feedback for one day. Please try again tomorrow.",
    });
  });

  it("goes through the service, the seam every transport shares", async () => {
    const spy = jest.spyOn(hrisApiFeedbackService, "send").mockResolvedValue({ id: "fb-3" });
    await sendFeedbackAction({ kind: "ASSISTANT_RATING", message: "", context: { rating: "UP", messageId: "m1" } });
    expect(spy).toHaveBeenCalledWith({ kind: "ASSISTANT_RATING", message: "", context: { rating: "UP", messageId: "m1" } });
  });
});
