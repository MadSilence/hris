import { fireEvent, render, screen } from "@testing-library/react";
import { aProcessSummary } from "@/test/fixtures/lifecycleProcess";
import { FinishedList } from "./FinishedList";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("@/components/ui/PersonName", () => ({
  PersonName: ({ id, children }: { id: string; children: React.ReactNode }) => <a href={`/people/${id}`}>{children}</a>,
}));

it("opens a process from its row, and leaves a name inside it to the name", () => {
  render(<FinishedList rows={[aProcessSummary({ id: "f1", status: "COMPLETED", closedAt: "2026-12-09T10:00:00Z", target: { id: "anna", name: "Anna Miller" } })]} />);
  const name = screen.getByRole("link", { name: "Anna Miller" });
  name.addEventListener("click", (event) => event.preventDefault());
  fireEvent.keyDown(name, { key: "Enter" });
  fireEvent.click(name);
  expect(mockPush).not.toHaveBeenCalled();
  fireEvent.keyDown(screen.getByTestId("finished-row"), { key: "Enter" });
  expect(mockPush).toHaveBeenCalledWith("/processes/f1");
});
