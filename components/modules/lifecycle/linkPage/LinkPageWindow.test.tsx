import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { LinkPage } from "@/models/lifecycle";
import { EMPTY_PAGE } from "./linkPageDraft";
import { LinkPageWindow } from "./LinkPageWindow";

jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: { name: "Acme" } }) }));
jest.mock("@/components/audience/hooks/useSegmentResolve", () => ({ useSegmentResolve: () => ({ items: [], isLoading: false }) }));

const stored: LinkPage = {
  welcome: { on: true, text: "Hi {firstName}", signedBy: { role: "COMPANY" } },
  firstDay: { on: false, rows: [] },
  meet: { on: true, people: [{ role: "MENTOR" }] },
};

const open = (page: LinkPage, onDone = jest.fn().mockResolvedValue(null)) => {
  const onClose = jest.fn();
  render(<LinkPageWindow of={{ kind: "template", value: { page, people: [] } }} onDone={onDone} onClose={onClose} />);
  return { onDone, onClose };
};
const done = () => fireEvent.click(screen.getByRole("button", { name: "Done" }));

describe("LinkPageWindow", () => {
  it("hands back what is switched on and closes", async () => {
    const { onDone, onClose } = open(stored);
    expect(screen.getByText("Everyone at Acme")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Mentor/ }));
    fireEvent.click(screen.getByRole("switch", { name: "Who you’ll meet" }));
    done();
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onDone).toHaveBeenCalledWith({ ...stored, meet: { on: false, people: [] } }, []);
  });

  it("stays open on a part switched on and left empty, and says so there", async () => {
    const { onDone, onClose } = open(EMPTY_PAGE);
    fireEvent.click(screen.getAllByRole("switch")[1]);
    done();
    const day = screen.getAllByRole("switch")[1].closest("section") as HTMLElement;
    expect(within(day).getAllByText(/./, { selector: "[role=alert], [role=alert] *" }).length).toBeGreaterThan(0);
    expect(onDone).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("shows a refusal and keeps what was typed", async () => {
    const { onClose } = open(stored, jest.fn().mockResolvedValue("Refused"));
    done();
    expect(await screen.findByText("Refused")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
