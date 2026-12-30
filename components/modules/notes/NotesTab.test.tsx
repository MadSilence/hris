import { fireEvent, render, screen } from "@testing-library/react";
import { ForbiddenError } from "@/components/clients/exceptions";
import { NotesTab } from "./NotesTab";
import { useNotes } from "./hooks/useNotesQueries";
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
jest.mock("./editor/NoteComposer", () => ({ NoteComposer: () => <div>the field</div> }));
jest.mock("./view/MakeTaskDialog", () => ({ MakeTaskDialog: () => null }));
jest.mock("./view/NoteCard", () => ({ NoteCard: ({ note }: { note: Note }) => <div>{`note ${note.id}`}</div> }));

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
