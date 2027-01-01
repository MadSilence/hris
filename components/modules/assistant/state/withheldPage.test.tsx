import * as React from "react";
import { render, screen } from "@testing-library/react";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { AssistantProvider } from "./AssistantProvider";
import { useAssistant } from "@/components/providers/AssistantContext";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => "/salary",
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "u-withheld-test" }),
}));

const Probe: React.FC = () => {
  const { origin, context } = useAssistant();
  return <span data-test="origin">{`${origin}:${context?.kind === "page" ? context.page : "-"}`}</span>;
};

const renderPage = (denied: boolean) => (
  <AssistantProvider>
    <Probe />
    {denied ? <AccessDenied /> : <p>Salaries</p>}
  </AssistantProvider>
);

describe("a page refused in place", () => {
  it("turns noddo to Home while the refusal shows, and back when it goes", () => {
    const { rerender } = render(renderPage(false));
    expect(screen.getByTestId("origin")).toHaveTextContent("salary:salary");

    rerender(renderPage(true));
    expect(screen.getByTestId("origin")).toHaveTextContent("home:home");

    rerender(renderPage(false));
    expect(screen.getByTestId("origin")).toHaveTextContent("salary:salary");
  });

  it("leaves the page as it is when only a region is refused", () => {
    render(
      <AssistantProvider>
        <Probe />
        <AccessDenied compact />
      </AssistantProvider>,
    );
    expect(screen.getByTestId("origin")).toHaveTextContent("salary:salary");
  });
});
