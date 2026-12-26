import { fireEvent, render, screen } from "@testing-library/react";

import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";

import { PersonCard, type PickedPerson } from "./PersonCard";

const lena: OrgChartUser = {
  id: "lena",
  managerId: "mark",
  managerHidden: false,
  firstName: "Lena",
  lastName: "Ford",
  email: "lena@example.com",
  avatarUrl: null,
  status: "ACTIVE",
  jobName: "Designer",
  department: { id: "d", name: "Design" },
  teams: [{ id: "t", name: "Brand" }],
  office: null,
  legalEntity: null,
  startDate: null,
  canChangeManager: true,
};
const mark: OrgChartUser = { ...lena, id: "mark", managerId: null, firstName: "Mark", jobName: "Head of design" };

const picked = (over: Partial<PickedPerson> = {}): PickedPerson => ({
  mode: "default",
  manager: mark,
  reportsCount: 0,
  candidates: [mark],
  onClose: jest.fn(),
  onStartChange: jest.fn(),
  onCancelChange: jest.fn(),
  onChoose: jest.fn(),
  ...over,
});

describe("PersonCard", () => {
  it("shows no status for somebody active, and Joining for somebody who has not started", () => {
    const { rerender } = render(<PersonCard user={lena} isYou={false} look="default" grip={false} />);
    expect(screen.queryByText("Active")).toBeNull();

    rerender(<PersonCard user={{ ...lena, status: "PROSPECTIVE" }} isYou={false} look="default" grip={false} />);
    expect(screen.queryByText("Active")).toBeNull();
    expect(screen.getByText(/joining/i)).toBeTruthy();
  });

  it("names every team the person is in, leaving out one that only repeats the department", () => {
    const user = {
      ...lena,
      teams: [
        { id: "t1", name: "Brand" },
        { id: "t2", name: "Design" },
        { id: "t3", name: "Web" },
      ],
    };
    const { rerender } = render(<PersonCard user={user} isYou={false} look="default" grip={false} />);
    expect(screen.getByText("Brand, Web")).toBeTruthy();

    rerender(<PersonCard user={user} isYou={false} look="picked" grip={false} picked={picked()} />);
    expect(screen.getByText("Brand, Web")).toBeTruthy();
  });

  it("cuts a long team list before the department, which keeps up to half the line", () => {
    const user = { ...lena, teams: [{ id: "t1", name: "Mobile Squad" }, { id: "t3", name: "ML & Analytics Squad" }] };
    render(<PersonCard user={user} isYou={false} look="default" grip={false} />);

    const department = screen.getByText("Design").parentElement;
    const teams = screen.getByText("Mobile Squad, ML & Analytics Squad").parentElement;
    expect(department?.className).toMatch(/\bshrink-0\b/);
    expect(department?.className).toMatch(/\bmax-w-1\/2\b/);
    expect(teams?.className).toMatch(/\bflex-1\b/);
  });

  it("offers Change only where the server says the reader may move the person", () => {
    const { rerender } = render(<PersonCard user={lena} isYou={false} look="picked" grip={false} picked={picked()} />);
    expect(screen.getByRole("button", { name: "Change" })).toBeTruthy();

    rerender(
      <PersonCard user={{ ...lena, canChangeManager: false }} isYou={false} look="picked" grip={false} picked={picked()} />,
    );
    expect(screen.queryByRole("button", { name: "Change" })).toBeNull();
  });

  it("says No manager only when there really is none", () => {
    const { rerender } = render(
      <PersonCard user={{ ...lena, managerId: null }} isYou={false} look="picked" grip={false} picked={picked({ manager: null })} />,
    );
    expect(screen.getByText("No manager")).toBeTruthy();

    rerender(
      <PersonCard
        user={{ ...lena, managerId: null, managerHidden: true }}
        isYou={false}
        look="picked"
        grip={false}
        picked={picked({ manager: null })}
      />,
    );
    expect(screen.queryByText("No manager")).toBeNull();
  });

  it("chooses nobody on Enter until something is typed", () => {
    const choose = jest.fn();
    render(<PersonCard user={{ ...lena, managerId: null }} isYou={false} look="picked" grip={false} picked={picked({ mode: "change", onChoose: choose })} />);
    fireEvent.keyDown(screen.getByPlaceholderText("Search people"), { key: "Enter" });
    expect(choose).not.toHaveBeenCalled();
  });

  it("marks somebody with the arrows before anything is typed, and Enter chooses them", () => {
    const choose = jest.fn();
    const ann = { ...mark, id: "ann", firstName: "Ann" };
    render(
      <PersonCard user={lena} isYou={false} look="picked" grip={false} picked={picked({ mode: "change", candidates: [mark, ann], onChoose: choose })} />,
    );
    const field = screen.getByPlaceholderText("Search people");
    fireEvent.keyDown(field, { key: "ArrowDown" });
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(field).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: /Ann Ford/ }).id);
    fireEvent.keyDown(field, { key: "Enter" });
    expect(choose).toHaveBeenCalledWith("ann");
  });

  it("leaves a key pressed on the fold pill to the pill", () => {
    const pick = jest.fn();
    render(<PersonCard user={lena} isYou={false} look="default" grip={false} onPick={pick} fold={{ count: 2, folded: true, onToggle: jest.fn() }} />);
    const card = screen.getByRole("button", { name: "Lena Ford" });
    const pill = screen.getAllByRole("button").find((one) => one !== card)!;
    expect(fireEvent.keyDown(pill, { key: "Enter" })).toBe(true);
    expect(pick).not.toHaveBeenCalled();
    fireEvent.keyDown(card, { key: "Enter" });
    expect(pick).toHaveBeenCalled();
  });

  it("picks the new manager from the search", () => {
    const choose = jest.fn();
    const ann = { ...mark, id: "ann", firstName: "Ann" };
    render(
      <PersonCard user={lena} isYou={false} look="picked" grip={false} picked={picked({ mode: "change", candidates: [ann, mark], onChoose: choose })} />,
    );

    expect(screen.getByText("Who does Lena report to?")).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("Search people"), { target: { value: "ann" } });
    fireEvent.keyDown(screen.getByPlaceholderText("Search people"), { key: "Enter" });
    expect(choose).toHaveBeenCalledWith("ann");
  });
});
