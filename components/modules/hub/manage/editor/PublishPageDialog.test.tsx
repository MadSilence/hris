import { act, fireEvent, render, screen } from "@testing-library/react";
import { buildPublishRequest, defaultAgreeBy, PublishPageDialog } from "./PublishPageDialog";

const today = new Date(2026, 11, 15);
const base = { firstPublish: false, choice: null, mustRead: true, draftAgreeBy: "2026-12-20", today };

describe("buildPublishRequest", () => {
  it("publishes changes as a fix that keeps every agreement and the page's date", () => {
    expect(buildPublishRequest(base)).toEqual({ kind: "FIX", whatChanged: [], agreeBy: "2026-12-20" });
    expect(buildPublishRequest({ ...base, choice: "KEEP" })).toEqual({ kind: "FIX", whatChanged: [], agreeBy: "2026-12-20" });
  });

  it("asks everyone again with a fresh two weeks to agree", () => {
    expect(buildPublishRequest({ ...base, choice: "ASK_AGAIN" })).toEqual({ kind: "NEW_VERSION", whatChanged: [], agreeBy: "2026-12-29" });
  });

  it("a first publish takes the page's date, or two weeks when it has none", () => {
    expect(buildPublishRequest({ ...base, firstPublish: true })).toEqual({ kind: "NEW_VERSION", whatChanged: [], agreeBy: "2026-12-20" });
    expect(buildPublishRequest({ ...base, firstPublish: true, draftAgreeBy: null }).agreeBy).toBe("2026-12-29");
  });

  it("a page nobody has to agree to carries no date", () => {
    expect(buildPublishRequest({ ...base, mustRead: false }).agreeBy).toBeNull();
    expect(buildPublishRequest({ ...base, mustRead: false, choice: "ASK_AGAIN" }).agreeBy).toBeNull();
  });

  it("defaults Agree by to two weeks from today", () => {
    expect(defaultAgreeBy(new Date(2026, 10, 12))).toBe("2026-11-26");
  });
});

describe("PublishPageDialog", () => {
  const renderDialog = (onPublish = jest.fn(() => Promise.resolve()), onOpenChange = jest.fn()) => {
    render(
      <PublishPageDialog open onOpenChange={onOpenChange} pageTitle="Leave policy" agreedCount={12} onPublish={onPublish} />,
    );
    return onPublish;
  };

  it("says who agreed and keeps their agreements by default, with no version anywhere", () => {
    renderDialog();
    expect(screen.getByRole("heading", { name: "Publish changes?" })).toBeInTheDocument();
    expect(screen.getByText("12 people have agreed to Leave policy.")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Keep their agreements/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Ask everyone to agree again/ })).not.toBeChecked();
    expect(screen.queryByText(/version/i)).not.toBeInTheDocument();
  });

  it("publishes with the choice made", async () => {
    const onPublish = renderDialog();
    fireEvent.click(screen.getByRole("radio", { name: /Ask everyone to agree again/ }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Publish" })));
    expect(onPublish).toHaveBeenCalledWith("ASK_AGAIN");
  });

  it("stays open and says the draft is saved when publishing fails", async () => {
    const onOpenChange = jest.fn();
    renderDialog(jest.fn(() => Promise.reject(new Error("down"))), onOpenChange);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Publish" })));
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't publish. Your draft is saved.");
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });
});
