import { act, fireEvent, render, screen } from "@testing-library/react";
import type { PlacementKind } from "@/models/placement";
import { showSuccess } from "@/lib/errors/errorToast";
import { EndPlace } from "./EndPlace";

type Impact = { people: number; notStarted?: number; departments: number; inactive?: number; planned?: []; automations?: string[]; assignmentRuleCount?: number };
jest.mock("@/lib/errors/errorToast", () => ({ ...jest.requireActual<object>("@/lib/errors/errorToast"), showSuccess: jest.fn() }));
let mockImpact: { data?: Impact; isLoading: boolean; isError: boolean };
const mockRefetch = jest.fn();
const mockMove = jest.fn();
jest.mock("./useEndPlace", () => ({
  usePlaceImpact: () => ({ ...mockImpact, refetch: mockRefetch }),
  useMovePeople: () => ({ mutateAsync: mockMove }),
}));

const inside = (people: number, departments = 0, more: Partial<Impact> = {}) => {
  mockImpact = { data: { people, departments, ...more }, isLoading: false, isError: false };
};
const onEnd = jest.fn();
const onClose = jest.fn();
const show = (kind: PlacementKind, ending: "archive" | "delete", over: Partial<React.ComponentProps<typeof EndPlace>> = {}) =>
  render(
    <EndPlace
      kind={kind}
      id="d1"
      name="Backend"
      ending={ending}
      targets={{ options: [{ value: "d2", label: "Platform" }, { value: "d3", label: "Mobile" }] }}
      canMove
      onEndAction={onEnd}
      onCloseAction={onClose}
      {...over}
    />,
  );
const press = (name: string) => act(async () => { fireEvent.click(screen.getByRole("button", { name })); });
const pick = async (label: string) => {
  fireEvent.click(screen.getByRole("combobox"));
  fireEvent.click(await screen.findByRole("option", { name: label }));
};
const said = () => screen.getByRole("alertdialog");

describe("archiving or deleting what people belong to", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    onEnd.mockResolvedValue(undefined);
    mockMove.mockResolvedValue(undefined);
    mockRefetch.mockImplementation(async () => ({ data: mockImpact.data }));
  });

  it.each([
    ["archive", "Backend can’t be archived yet"],
    ["delete", "Backend can’t be deleted yet"],
  ] as const)("%s: says who is inside and never does it", (ending, title) => {
    inside(9, 2);
    show("departments", ending);
    expect(screen.getByRole("alertdialog", { name: title })).toHaveTextContent(
      "9 people and 2 departments are in it. Move them to another department first.",
    );
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Close", "Move people"]);
  });

  it.each([
    ["departments", 1, 0, "1 person is in it. Move them to another department first."],
    ["departments", 0, 1, "1 department is in it. Move them to another department first."],
    ["departments", 0, 3, "3 departments are in it. Move them to another department first."],
    ["departments", 1, 3, "1 person and 3 departments are in it. Move them to another department first."],
    ["teams", 4, 0, "4 people are in it. Move them to another team first."],
    ["legal-entities", 1, 0, "1 person is in it. Move them to another legal entity first."],
    ["job-roles", 2, 0, "2 people have this job. Move them to another job first."],
  ] as const)("counts who is in one of the %s: %i and %i", (kind, people, departments, text) => {
    inside(people, departments);
    show(kind, "archive");
    expect(said()).toHaveTextContent(text);
  });

  it.each([
    ["teams", 16, 1, "15 people and 1 who hasn’t started are in it."],
    ["teams", 1, 1, "1 person who hasn’t started is in it."],
    ["job-roles", 5, 2, "3 people and 2 who haven’t started have this job."],
  ] as const)("tells those who haven’t started apart in one of the %s", (kind, people, notStarted, text) => {
    inside(people, 0, { notStarted });
    show(kind, "archive");
    expect(said()).toHaveTextContent(text);
  });

  it("asks nothing until it knows who is inside", () => {
    mockImpact = { isLoading: true, isError: false };
    show("offices", "archive", { archiveNote: "It stops being the headquarters." });
    expect(said()).toHaveTextContent("Checking who is in it");
    expect(said()).not.toHaveTextContent("headquarters");
    expect(screen.getByRole("button", { name: "Archive" })).toBeDisabled();
  });

  it("says what else an office's archive takes", () => {
    inside(0);
    show("offices", "archive", { archiveNote: "It stops being the headquarters." });
    expect(said()).toHaveTextContent("It stops being the headquarters.");
  });

  it("moves them, then asks the question", async () => {
    inside(9, 2);
    show("departments", "archive");
    await press("Move people");
    expect(screen.getByRole("alertdialog", { name: "Move 9 people out of Backend" })).toHaveTextContent(
      "Then Backend is empty and you can archive it.",
    );
    expect(said()).toHaveTextContent("Its 2 departments move with their people");

    await pick("Platform");
    mockRefetch.mockImplementation(async () => { inside(0); return { data: mockImpact.data }; });
    await press("Move");

    expect(mockMove).toHaveBeenCalledWith({ kind: "departments", id: "d1", targetId: "d2" });
    expect(onEnd).not.toHaveBeenCalled();
    expect(screen.getByRole("alertdialog", { name: "Archive Backend?" })).toHaveTextContent(
      "It leaves lists and pickers. You can bring it back from Archived.",
    );
    await press("Archive");
    expect(onEnd).toHaveBeenCalled();
  });

  it("asks for a place on Move with none picked", async () => {
    inside(3);
    show("offices", "delete");
    await press("Move people");
    expect(said()).toHaveTextContent("Then Backend is empty and you can delete it.");
    await press("Move");
    expect(screen.getByRole("alert")).toHaveTextContent("Pick an office");
    expect(mockMove).not.toHaveBeenCalled();
  });

  it("can leave them without one, and says where the departments go then", async () => {
    inside(3, 1);
    show("departments", "archive");
    await press("Move people");
    await pick("Leave them without a department");
    expect(said()).toHaveTextContent("Its 1 department keeps its people and moves to the top level");
    await press("Move");
    expect(mockMove).toHaveBeenCalledWith({ kind: "departments", id: "d1", targetId: null });
  });

  it("keeps the window and what was picked when the move is refused", async () => {
    inside(3);
    mockMove.mockRejectedValue(new Error("Office is required."));
    show("offices", "archive");
    await press("Move people");
    await pick("Mobile");
    await press("Move");
    expect(said()).toHaveTextContent("Office is required.");
    expect(showSuccess).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox")).toHaveValue("Mobile");
  });

  it.each([
    ["departments", 9, "Platform", "9 people moved to Platform"],
    ["departments", 1, "Platform", "1 person moved to Platform"],
    ["offices", 9, "Leave them without an office", "9 people are now without an office"],
    ["job-roles", 1, "Leave them without a job", "1 person is now without a job"],
    ["teams", 9, "Take them out of this team", "9 people taken out of Backend"],
  ] as const)("one of the %s, %i inside, %s: says they moved", async (kind, people, choice, toast) => {
    inside(people);
    show(kind, "archive");
    await press("Move people");
    await pick(choice);
    await press("Move");
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(showSuccess).toHaveBeenCalledWith(toast);
  });

  it("says what was deleted, by its name", async () => {
    inside(0);
    show("teams", "delete");
    await press("Delete");
    expect(showSuccess).toHaveBeenCalledWith("Backend deleted");
  });

  it("offers no move to somebody who may not make one", () => {
    inside(3);
    show("teams", "delete", { canMove: false });
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Close"]);
  });

  it("shows who came in while the question was open, and any other refusal in words", async () => {
    inside(0);
    onEnd.mockRejectedValue(new Error("Nope."));
    const { rerender } = show("teams", "archive");
    await press("Archive");
    expect(said()).toHaveTextContent("Nope.");

    mockRefetch.mockImplementation(async () => { inside(1); return { data: mockImpact.data }; });
    await press("Archive");
    rerender(<EndPlace kind="teams" id="d1" name="Backend" ending="archive" targets={{ options: [] }} canMove onEndAction={onEnd} onCloseAction={onClose} />);
    expect(screen.getByRole("alertdialog", { name: "Backend can’t be archived yet" })).toBeInTheDocument();
  });

  it("says what a delete takes besides", () => {
    inside(0, 0, { inactive: 2, assignmentRuleCount: 1, automations: [] });
    show("job-family", "delete", { jobs: 3 });
    expect(said()).toHaveTextContent("It and its 3 jobs are deleted and can’t be undone");
    expect(said()).toHaveTextContent("2 inactive people lose it from their profile");
    expect(said()).toHaveTextContent("1 assignment rule will be removed.");
  });
});
