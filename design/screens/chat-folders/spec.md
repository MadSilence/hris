---
status: building
screen: chat-folders
owner: Ulia
updated: 2026-12-11
---

# Chat — folders can be named, renamed and deleted

## What it is for
A new folder used to be "New folder 1" forever. Now it is named when made and every folder has Rename and Delete. Approved 11 Dec (U8).

## Where it lives
Chat screen, chats column, Folders.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `CF1-NameNewFolder` — `export/CF1-NameNewFolder.html`, `images/CF1-NameNewFolder.png` | 1710×1112 | 1 · Chat folders — a new folder is named right away: the row opens with "New folder" selected in a field (accent focus); typing names it, Enter or a click outside saves, Esc keeps "New folder" |
| `CF2-FolderMenu` — `export/CF2-FolderMenu.html`, `images/CF2-FolderMenu.png` | 1710×1112 | 2 · Chat folders — every folder row has ⋯ on hover: Rename (the name turns into the same field) · Delete folder (red). Delete moves its chats back to Recents, no confirm; toast "Folder deleted" with Undo |

## Layout
- CF1: "New folder" makes the row with a field, "New folder" selected, accent focus ring; typing names it; Enter or a click outside saves; Esc keeps "New folder".
- CF2: every folder row shows ⋯ on hover → menu (SPEC § 13): Rename (the name turns into the same field) · Delete folder (red, last). Delete moves its chats back to Recents, no confirm; toast "Folder deleted" with Undo.

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Naming | CF1 | CF1-NameNewFolder |
| Menu | CF2 | CF2-FolderMenu |
| Empty name on Enter | Keeps "New folder" | — |
| Long name | Cut with … in the row; full in the field | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| New folder | Folders header | Row with focused field | No |
| Rename | ⋯ menu | Inline field | No |
| Delete folder | ⋯ menu | Chats go to Recents; toast Folder deleted · Undo | No (Undo) |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/chat-folders/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** Sidebar › Chat, the chats column, Folders. Code: `components/modules/assistant/chatScreen/ChatsColumn.tsx` (`FolderRow` — the field and the ⋯ menu), `ChatScreen.tsx` (Delete folder with Undo), `store/chatStore.ts`.
- **Differs from the design:** A new folder is made from a chat's ⋯ › Move to folder › New folder, with that chat in it; the Folders header has no button of its own, and Folders shows only once a folder exists.
- **Images of the real screen:** none yet — the picture with a named folder (CF1, CF2) is still owed.
