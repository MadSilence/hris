import { act, fireEvent, render, screen } from "@testing-library/react";
import { MakeTaskDialog } from "./MakeTaskDialog";
import { useNotePeople } from "../hooks/useNotesQueries";
import type { Note, NoteCandidate } from "@/models/notes";

jest.mock("@/components/providers/CurrentUserProvider", () => ({ useCurrentUser: () => ({ user: { id: "me" } }) }));
jest.mock("../hooks/useNotesQueries", () => ({ useNotePeople: jest.fn() }));

const person = (id: string, name: string): NoteCandidate => ({
  id, name, avatarUrl: null, jobTitle: null, officeName: null, canSeeNotes: true, pronouns: null,
});
const note = {
  id: "n1", subjectUserId: "ruta", author: null, createdAt: "2026-11-19T10:00:00Z", files: [], task: null,
  body: JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Follow up" }] }] }),
} as unknown as Note;

it("searches for the person on the server, and keeps somebody only the search finds", async () => {
  jest.useFakeTimers();
  (useNotePeople as jest.Mock).mockImplementation((_user: string, q: string) => ({
    data: q === "zo" ? [person("zoe", "Zoe Young")] : [person("me", "Petr K")],
  }));
  const onCreate = jest.fn().mockResolvedValue("t1");
  render(<MakeTaskDialog userId="ruta" personName="Ruta" note={note} onClose={jest.fn()} onCreate={onCreate} />);
  const field = screen.getByRole("combobox", { name: "For" });
  expect(field).toHaveValue("Petr K (you)");

  fireEvent.change(field, { target: { value: "zo" } });
  act(() => void jest.advanceTimersByTime(300));
  expect(useNotePeople).toHaveBeenCalledWith("ruta", "zo", false);
  fireEvent.click(screen.getByRole("option", { name: /Young/ }));
  act(() => void jest.advanceTimersByTime(300));
  expect(field).toHaveValue("Zoe Young");

  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Create task" })); });
  expect(onCreate).toHaveBeenCalledWith(expect.objectContaining({ assigneeUserId: "zoe" }));
  jest.useRealTimers();
});
