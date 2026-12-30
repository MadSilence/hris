import * as React from "react";
import { render, screen } from "@testing-library/react";
import { NoteBodyView } from "./view/NoteBodyView";
import { NoteCard, type NoteActions } from "./view/NoteCard";
import { isEmptyNote, noteFirstLine, noteOneLine, notePlainText, parseNote } from "./editor/noteDoc";
import type { Note } from "@/models/notes";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...rest }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

// The menu's items, flattened: what each reader is offered is the point here, not Radix's portal.
jest.mock("@/components/ui/RowActionsMenu", () => ({
  RowActionsMenu: ({ children, label }: { children: React.ReactNode; label: string }) => (
    <div role="menu" aria-label={label}>
      {children}
    </div>
  ),
  RowAction: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button type="button" role="menuitem" onClick={onClick}>
      {children}
    </button>
  ),
  RowActionDestructive: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button type="button" role="menuitem" onClick={onClick}>
      {children}
    </button>
  ),
}));

const doc = (...blocks: object[]) => JSON.stringify({ type: "doc", content: blocks });
const para = (...content: object[]) => ({ type: "paragraph", content });
const text = (value: string, marks?: object[]) => ({ type: "text", text: value, ...(marks ? { marks } : {}) });

const note = (over: Partial<Note> = {}): Note => ({
  id: "n1",
  subjectUserId: "ruta",
  author: { id: "lena", name: "Lena Novak", avatarUrl: null, active: true },
  body: doc(para(text("Wants to lead the design system work."))),
  createdAt: "2026-11-19T10:00:00Z",
  editedAt: null,
  editedBy: null,
  visibleToSubject: false,
  pinned: false,
  files: [],
  task: null,
  canChange: true,
  canDelete: true,
  version: "v1",
  ...over,
});

const actions: NoteActions = { edit: jest.fn(), pin: jest.fn(), show: jest.fn(), makeTask: jest.fn(), copyLink: jest.fn(), remove: jest.fn() };

const items = () => screen.queryAllByRole("menuitem").map((el) => el.textContent);

const renderCard = (over: Partial<Note>, props: { canWrite?: boolean; subjectView?: boolean } = {}) =>
  render(
    <NoteCard
      note={note(over)}
      userId="ruta"
      personName="Rūta"
      companyName="Acme"
      canWrite={props.canWrite ?? true}
      subjectView={props.subjectView ?? false}
      actions={actions}
    />,
  );

describe("the note body", () => {
  it("reads text, mentions and lists, and gives the task its first line", () => {
    const body = parseNote(
      doc(
        para(text("Talked to "), { type: "mention", attrs: { id: "p", label: "Petr Kastahlod" } }),
        { type: "bulletList", content: [{ type: "listItem", content: [para(text("keep 30 minutes"))] }, { type: "listItem", content: [para(text("first one on 2 Dec"))] }] },
      ),
    );
    expect(notePlainText(body)).toBe("Talked to @Petr Kastahlod\nkeep 30 minutes\nfirst one on 2 Dec");
    expect(noteFirstLine(body)).toBe("Talked to @Petr Kastahlod");
    expect(noteOneLine(body)).toBe("Talked to @Petr Kastahlod keep 30 minutes, first one on 2 Dec");
    expect(isEmptyNote(parseNote(doc(para())))).toBe(true);
    expect(parseNote("not json")).toEqual({ type: "doc", content: [] });
  });

  it("is drawn from its JSON: an unsafe link stays text, a script is never markup, a match is marked", () => {
    const { container } = render(
      <NoteBodyView
        body={doc(
          para(text("open me", [{ type: "link", attrs: { href: "javascript:alert(1)" } }])),
          para(text("<img src=x onerror=alert(1)>")),
          para(text("a safe ", []), text("link", [{ type: "link", attrs: { href: "https://acme.test" } }])),
          para(text("the design system audit")),
        )}
        query="design"
      />,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("open me").closest("a")).toBeNull();
    expect(screen.getByText("link").closest("a")?.getAttribute("href")).toBe("https://acme.test");
    expect(container.querySelector("mark")?.textContent).toBe("design");
  });
});

describe("⋯ on a note", () => {
  it("offers its author everything", () => {
    renderCard({});
    expect(items()).toEqual(["Edit", "Pin to top", "Show to Rūta", "Make it a task", "Copy link", "Delete"]);
  });

  it("offers somebody else's note only pin, task and link", () => {
    renderCard({ canChange: false, canDelete: false });
    expect(items()).toEqual(["Pin to top", "Make it a task", "Copy link"]);
  });

  it("offers Delete, and no Edit, to whoever manages the notes", () => {
    renderCard({ canChange: false, canDelete: true });
    expect(items()).toEqual(["Pin to top", "Make it a task", "Copy link", "Delete"]);
  });

  it("says Hide for a note the person can read, and Unpin for a pinned one", () => {
    renderCard({ visibleToSubject: true, pinned: true });
    expect(items()).toEqual(["Edit", "Unpin", "Hide from Rūta", "Make it a task", "Copy link", "Delete"]);
    expect(screen.getByText("Visible to Rūta")).toBeTruthy();
  });

  it("leaves a reader without the right only the link", () => {
    renderCard({ canChange: false, canDelete: false }, { canWrite: false });
    expect(items()).toEqual(["Copy link"]);
  });

  it("has no ⋯ in the person's own view", () => {
    renderCard({ visibleToSubject: true, canChange: false, canDelete: false }, { subjectView: true });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(screen.queryByText("Visible to Rūta")).toBeNull();
  });

  it("says who edited it, and that its author left", () => {
    renderCard({ editedAt: "2026-11-20T10:00:00Z", editedBy: { id: "ulia", name: "Ulia Tykoon", avatarUrl: null, active: true } });
    expect(screen.getByText("Edited by Ulia Tykoon")).toBeTruthy();
    renderCard({ id: "n2", author: { id: "anna", name: "Anna Petrova", avatarUrl: null, active: false } });
    expect(screen.getByText("No longer at Acme")).toBeTruthy();
  });
});
