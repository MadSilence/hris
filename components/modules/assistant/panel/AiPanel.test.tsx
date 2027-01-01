import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { AssistantProvider } from "../state/AssistantProvider";
import { useAssistant } from "@/components/providers/AssistantContext";
import { AiPanel } from "./AiPanel";

const push = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: jest.fn() }),
  usePathname: () => "/dashboard",
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "u-panel-test" }),
}));

const Probe: React.FC = () => {
  const { ask, askInChat, pending } = useAssistant();
  return (
    <>
      <button type="button" onClick={() => ask("Who is out?")}>ask here</button>
      <button type="button" onClick={() => askInChat("Who joined?")}>ask in chat</button>
      <span data-test="pending">{pending ? `${pending.for}:${pending.text}` : "none"}</span>
    </>
  );
};

const renderPanel = () =>
  render(
    <AssistantProvider>
      <Probe />
      <AiPanel />
    </AssistantProvider>,
  );

// jsdom lays nothing out; the thread only asks to follow its last message.
Element.prototype.scrollTo = jest.fn();

beforeEach(() => {
  push.mockReset();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe("the panel and a handed-over question", () => {
  it("asks a question meant for the panel", async () => {
    renderPanel();

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "ask here" })));

    expect(screen.getByTestId("pending")).toHaveTextContent("none");
    expect(screen.getAllByText("Who is out?").length).toBeGreaterThan(0);
  });

  it("leaves a question handed to the Chat screen for it, even while open", async () => {
    window.sessionStorage.setItem("noddo.aiPanel.open", "1");
    renderPanel();

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "ask in chat" })));

    expect(push).toHaveBeenCalledWith("/chat");
    expect(screen.getByTestId("pending")).toHaveTextContent("chat:Who joined?");
    expect(screen.queryByText("Who joined?", { selector: "p, div" })).not.toBeInTheDocument();
  });
});
