import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ForbiddenError } from "@/components/clients/exceptions";
import { NotesTab } from "./NotesTab";
import { useNotes } from "./hooks/useNotesQueries";
import type { NoteDraft } from "./editor/NoteComposer";
import type { NoteActions } from "./view/NoteCard";
import type { Note, NotesPage } from "@/models/notes";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), useSearchParams: () => new URLSearchParams() }));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: { firstName: "Olga", lastName: "Berg" } }) }));
jest.mock("@/components/providers/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: { name: "Acme" } }) }));
jest.mock("@/components/providers/CurrentUserProvider", () => ({ useCurrentUser: () => ({ user: { id: "olga" } }) }));
jest.mock("./actions/notesActions", () => ({}));
jest.mock("./hooks/useNotesQueries", () => ({
  useNotes: jest.fn(),
  useNote: () => ({ data: undefined, error: null }),
  useInvalidateNotes: () => jest.fn(),
}));
const setDirty = jest.fn();
jest.mock("@/components/modules/organization/modules/profile/context/ProfileEditGuard", () => ({
  useProfileEditGuard: () => ({ isDirty: false, setDirty: (...args: unknown[]) => setDirty(...args), leaveTo: jest.fn() }),
}));
let typeNew: (draft: NoteDraft | null) => void = () => {};
let typeEdit: (draft: NoteDraft | null) => void = () => {};
jest.mock("./editor/NoteComposer", () => ({
  NoteComposer: ({ onDraft }: { onDraft: (draft: NoteDraft | null) => void }) => {
    typeNew = onDraft;
    return <div>the field</div>;
  },
}));
jest.mock("./editor/NoteEditor", () => ({
  NoteEditor: ({ note, onCancel, onDraft }: { note: Note; onCancel: () => void; onDraft: (draft: NoteDraft | null) => void }) => {
    typeEdit = onDraft;
    return <button type="button" onClick={onCancel}>{`cancel ${note.id}`}</button>;
  },
}));
jest.mock("./view/MakeTaskDialog", () => ({ MakeTaskDialog: () => null }));
jest.mock("./view/NoteCard", () => ({
  NoteCard: ({ note, actions, editor }: { note: Note; actions: NoteActions; editor?: React.ReactNode }) => (
    <div>
      {`note ${note.id}`}
      <button type="button" onClick={() => actions.edit(note)}>{`edit ${note.id}`}</button>
      {editor}
    </div>
  ),
}));

const page = (viewer: NotesPage["viewer"]): NotesPage => ({
  viewer,
  total: 40,
  pinned: [],
  items: [{ id: "n1", createdAt: "2026-11-19T10:00:00Z" } as Note],
  nextCursor: "c",
});
const READER: NotesPage["viewer"] = { mode: "READER", canWrite: true };
const fetchNextPage = jest.fn();
const read = (over: object) =>
  (useNotes as jest.Mock).mockReturnValue({
    data: { pages: [page(READER)] }, isPending: false, isError: false, error: null, hasNextPage: false,
    isFetchingNextPage: false, isFetchNextPageError: false, fetchNextPage, refetch: jest.fn(), ...over,
  });

it("gives a System Owner the field on their own tab, and nobody else", () => {
  read({});
  const { unmount } = render(<NotesTab userId="olga" />);
  expect(screen.getByText("the field")).toBeInTheDocument();
  unmount();

  read({ data: { pages: [page({ mode: "SUBJECT", canWrite: false })] } });
  render(<NotesTab userId="olga" />);
  expect(screen.queryByText("the field")).toBeNull();
});

it("keeps the notes already read when the next page fails, and asks for it again only when told to", () => {
  read({ isError: true, isFetchNextPageError: true, hasNextPage: true, error: new Error("x") });
  render(<NotesTab userId="ruta" />);
  expect(screen.getByText("note n1")).toBeInTheDocument();
  expect(fetchNextPage).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(fetchNextPage).toHaveBeenCalledTimes(1);
});

it("takes the notes away on a refusal", () => {
  read({ isError: true, error: new ForbiddenError("no") });
  render(<NotesTab userId="ruta" />);
  expect(screen.queryByText("note n1")).toBeNull();
});

describe("text that is not saved", () => {
  const save = jest.fn();
  beforeEach(() => {
    save.mockReset().mockResolvedValue(true);
    setDirty.mockClear();
    read({});
  });

  it("closes an unchanged edit without a question", () => {
    render(<NotesTab userId="ruta" />);
    fireEvent.click(screen.getByText("edit n1"));
    fireEvent.click(screen.getByText("cancel n1"));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.queryByText("cancel n1")).toBeNull();
  });

  it("asks before Cancel or a search takes a changed note away", async () => {
    render(<NotesTab userId="ruta" />);
    fireEvent.click(screen.getByText("edit n1"));
    act(() => typeEdit({ save }));

    fireEvent.click(screen.getByText("cancel n1"));
    fireEvent.click(await screen.findByRole("button", { name: "Close" }));
    expect(screen.getByText("cancel n1")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search notes"), { target: { value: "x" } });
    save.mockResolvedValueOnce(false);
    fireEvent.click(await screen.findByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(screen.getByText("cancel n1")).toBeInTheDocument();

    fireEvent.click(screen.getByText("cancel n1"));
    fireEvent.click(await screen.findByRole("button", { name: "Don’t save" }));
    await waitFor(() => expect(screen.queryByText("cancel n1")).toBeNull());
  });

  it("holds the profile's ways out while either field has a draft, and saves both from the question", async () => {
    const { unmount } = render(<NotesTab userId="ruta" />);
    expect(setDirty).toHaveBeenLastCalledWith(false, expect.anything());
    const saveNew = jest.fn().mockResolvedValue(true);
    act(() => typeNew({ save: saveNew }));
    fireEvent.click(screen.getByText("edit n1"));
    act(() => typeEdit({ save }));
    expect(setDirty).toHaveBeenLastCalledWith(true, expect.anything());

    await expect(setDirty.mock.lastCall?.[1]()).resolves.toBe(true);
    expect(save).toHaveBeenCalledTimes(1);
    expect(saveNew).toHaveBeenCalledTimes(1);

    unmount();
    expect(setDirty).toHaveBeenLastCalledWith(false);
  });
});
