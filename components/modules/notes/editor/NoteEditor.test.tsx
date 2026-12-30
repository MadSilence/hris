import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NoteEditor } from "./NoteEditor";
import { updateNoteAction } from "../actions/notesActions";
import { showError } from "@/lib/errors/errorToast";
import { errorCodes } from "@/lib/errors/codes";
import type { Note } from "@/models/notes";
import type { ComposerSubmit } from "./NoteComposer";

jest.mock("../actions/notesActions", () => ({ updateNoteAction: jest.fn() }));
jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn() }));
jest.mock("@/lib/errors/unwrapAction", () => ({
  unwrapAction: (result: { refusal?: unknown }) => {
    if (result?.refusal) throw result.refusal;
  },
}));
jest.mock("./NoteComposer", () => ({
  NoteComposer: ({ onSubmit }: { onSubmit: (value: ComposerSubmit) => Promise<boolean> }) => (
    <button type="button" onClick={() => void onSubmit({ body: "mine", visibleToSubject: false, fileIds: [] })}>
      Save
    </button>
  ),
}));

const update = updateNoteAction as jest.Mock;
const note = (version: string) => ({ id: "n1", version }) as Note;

it("keeps the text when somebody else saved first, says so, and saves over theirs the second time", async () => {
  const onSaved = jest.fn();
  const reread = jest.fn().mockResolvedValue(undefined);
  const editor = (version: string) => (
    <NoteEditor userId="ruta" personName="Ruta" note={note(version)} reread={reread} onSaved={onSaved} onCancel={jest.fn()} onDraft={jest.fn()} />
  );
  const { rerender } = render(editor("v1"));
  // Their version arrives with a re-read before the save: the draft still stands on the one it was opened with.
  rerender(editor("v2"));
  update.mockResolvedValueOnce({ refusal: { code: errorCodes.common.CONCURRENT_MODIFICATION } });
  fireEvent.click(screen.getByText("Save"));

  expect(await screen.findByText(/Somebody else changed this note/)).toBeInTheDocument();
  expect(update).toHaveBeenLastCalledWith(expect.objectContaining({ write: expect.objectContaining({ body: "mine", version: "v1" }) }));
  expect(reread).toHaveBeenCalled();
  expect(onSaved).not.toHaveBeenCalled();
  expect(showError).not.toHaveBeenCalled();

  update.mockResolvedValueOnce({});
  fireEvent.click(screen.getByText("Save"));
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(update).toHaveBeenLastCalledWith(expect.objectContaining({ write: expect.objectContaining({ version: "v2" }) }));
});
