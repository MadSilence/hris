import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Editor } from "@tiptap/react";
import { TooltipProvider } from "@/components/desact/tooltip";
import { NoteComposer } from "./NoteComposer";
import type { Note } from "@/models/notes";

const mockUpload = jest.fn();
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { upload: (...args: unknown[]) => mockUpload(...args) } }) }));
let people: object = {};
beforeEach(() => {
  people = { data: [], isFetching: false };
});
jest.mock("../hooks/useNotesQueries", () => ({ useNotePeople: () => people }));

// Keys in the database's order, not the editor's.
const body = '{"type":"doc","content":[{"type":"paragraph","content":[{"text":"Agreed until March","type":"text"}]}]}';
const note = { id: "n1", body, visibleToSubject: false, files: [] as Note["files"] } as Note;

const open = async (editing?: Note) => {
  const onDraft = jest.fn();
  const onSubmit = jest.fn().mockResolvedValue(true);
  render(
    <TooltipProvider>
      <NoteComposer userId="ruta" personName="Ruta" editing={editing} onSubmit={onSubmit} onCancel={jest.fn()} onDraft={onDraft} />
    </TooltipProvider>,
  );
  const field = await screen.findByRole("textbox");
  const editor = (field as unknown as { editor: Editor }).editor;
  // The editor says it was created on the next tick.
  await act(async () => void (await new Promise((done) => setTimeout(done, 10))));
  return { onDraft, onSubmit, editor };
};

it("has no draft while an opened note is as it was, and has one while its text or its visibility differs", async () => {
  const { onDraft, editor } = await open(note);
  expect(onDraft).not.toHaveBeenCalled();

  act(() => void editor.commands.setContent("<p>Agreed until April</p>", { emitUpdate: true }));
  expect(onDraft).toHaveBeenLastCalledWith({ save: expect.any(Function) });
  act(() => void editor.commands.setContent("<p>Agreed until March</p>", { emitUpdate: true }));
  expect(onDraft).toHaveBeenLastCalledWith(null);

  fireEvent.click(screen.getByRole("switch"));
  expect(onDraft).toHaveBeenLastCalledWith({ save: expect.any(Function) });
});

it("counts a new note as a draft once it says something, and not after it is added", async () => {
  const { onDraft, onSubmit, editor } = await open();
  fireEvent.click(screen.getByRole("switch"));
  act(() => void editor.commands.setContent("<p>  </p>", { emitUpdate: true }));
  expect(onDraft).not.toHaveBeenCalled();

  act(() => void editor.commands.setContent("<p>Call Ruta</p>", { emitUpdate: true }));
  const draft = onDraft.mock.lastCall?.[0];
  await act(async () => expect(await draft.save()).toBe(true));
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ body: expect.stringContaining("Call Ruta") }));
  await waitFor(() => expect(onDraft).toHaveBeenLastCalledWith(null));
});

describe("a note added while its file uploads", () => {
  const pick = (name: string) => {
    const input = document.querySelector("input[type=file]") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], name)] } });
  };
  /** Each upload waits until its own `store` is called. */
  const uploads = () => {
    const store: (() => Promise<void>)[] = [];
    mockUpload.mockImplementation((_path: string, form: FormData) => {
      const name = (form.get("file") as File).name;
      return new Promise((resolve) => store.push(() => act(async () => resolve({ id: `id-${name}`, name, size: 1 }))));
    });
    return store;
  };
  const type = (editor: Editor, html: string) => act(() => void editor.commands.setContent(html, { emitUpdate: true }));

  it("takes what is typed and attached until the upload ends", async () => {
    const store = uploads();
    const { onSubmit, editor } = await open();
    type(editor, "<p>First</p>");
    pick("one.pdf");
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Add note" })); });
    type(editor, "<p>First, and the last sentence</p>");
    pick("two.pdf");
    await store[0]();
    expect(onSubmit).not.toHaveBeenCalled();
    await store[1]();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ body: expect.stringContaining("the last sentence"), visibleToSubject: false, fileIds: ["id-one.pdf", "id-two.pdf"] });
  });

  it("is read-only for the save itself, and keeps a file added meanwhile for the next note", async () => {
    const store = uploads();
    const { onSubmit, editor } = await open();
    let saved: (ok: boolean) => void = () => {};
    onSubmit.mockReturnValue(new Promise((resolve) => { saved = resolve; }));
    type(editor, "<p>First</p>");
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Add note" })); });
    expect(editor.isEditable).toBe(false);
    pick("late.pdf");
    await act(async () => saved(true));
    expect(editor.isEditable).toBe(true);
    expect(editor.getText()).toBe("");
    expect(screen.getByText("late.pdf")).toBeInTheDocument();
    await store[0]();
  });
});

it("says the people could not be read after an @, not that nobody has that name", async () => {
  const refetch = jest.fn();
  people = { data: undefined, isFetching: false, isError: true, refetch };
  const { editor } = await open();
  // jsdom measures nothing, and the list hangs from the place of the @.
  jest.spyOn(editor.view, "coordsAtPos").mockReturnValue({ left: 0, right: 0, top: 0, bottom: 0 });
  act(() => void editor.chain().focus().insertContent("@an").run());
  fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect(refetch).toHaveBeenCalled();
  expect(screen.queryByText("No one called “an”")).not.toBeInTheDocument();
});
