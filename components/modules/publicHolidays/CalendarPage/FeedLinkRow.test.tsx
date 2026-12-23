import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { issueCalendarFeedAction } from "@/components/modules/calendarFeeds/actions/calendarFeedActions";
import { FeedLinkRow } from "./FeedLinkRow";

jest.mock("@/components/modules/calendarFeeds/actions/calendarFeedActions", () => ({ issueCalendarFeedAction: jest.fn() }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const issue = issueCalendarFeedAction as jest.Mock;
const show = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <FeedLinkRow calendarId="lt" />
    </QueryClientProvider>,
  );

describe("FeedLinkRow", () => {
  it("has the link in its field at once, and copies it", async () => {
    issue.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { path: "/calendar-feeds/ics/abc.ics" } });
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    show();
    const url = `${window.location.origin}/api/calendar-feeds/ics/abc.ics`;
    expect(await screen.findByDisplayValue(url)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(url));
  });

  it("says when the link cannot be had, with a way to try again", async () => {
    issue.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No key" });
    show();
    expect(await screen.findByRole("button", { name: /try again/i })).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
