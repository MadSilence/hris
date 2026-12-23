---
status: built
screen: time-off-doctors-note
owner: Ulia
updated: 2026-12-23
---

# Doctor’s note — asked on day N through the usual document request

## What it is for
A policy can ask for a doctor's note (rule "Doctor’s note": Always / From day [n]). noddo warns when the person asks for the time off, and on day N asks for the file through the product's ordinary document request, so the person meets it where every request lives.

## Where it lives
Request time off window (1); Home › Waiting on you (2a); the person's profile, Documents tab and Time off tab (2b, 2c); the time off itself opened (2d, 3, 4). It is a normal task, so it is in Tasks too. Inbox: once the Inbox design is approved.

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-doctors-note/`, every element measured in `../../measurements/time-off-doctors-note/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-29a-NoteAsk` | 1 · Asking for sick leave: a note will be needed from day 3 |
| `TT-29g-NoteRequestHome` | 2a · Day 3: the usual “Do” card on Home (it is a normal task, so it is in Tasks too) |
| `TT-29f-NoteRequestDocs` | 2b · Their Documents tab: the usual request box; a dot on the tab while something waits |
| `TT-29h-NoteRequestTimeOff` | 2c · The same request box on their Time off tab |
| `TT-29b-NotePerson` | 2d · Opening the sick leave: the same request inside it |
| `TT-29c-NoteManager` | 3 · The manager / admin: not uploaded yet |
| `TT-29d-NoteUploaded` | 4 · Uploaded: the file, also in Documents |

## Layout
- **1 Asking:** under the balance a Mist line with InformationCircle 16: "**You’ll need a doctor’s note from day 3.** On Wed 9 Dec we’ll ask you to upload it."
- **2a Home:** the built "Do" card: icon tile 36 with FileImport, title "Doctor’s note", under it "for your Sick leave · to upload", "Today" on the right; main line "Due Fri, 4 Dec"; the note line; Skip · **Upload** (primary, Upload01).
- **2b Documents tab:** the built RequestBox (accent-subtle, accent-muted border): white tile 40 with FileImport · "Upload: Doctor’s note" · in place of "Asked by": the policy's dot + "For your Sick leave · 30 Nov – 4 Dec" · "Due 4 Dec" (hourglass, pending) · the note set apart · Upload. **The Documents tab carries a 6 px accent dot after its name while a request waits there.**
- **2c Time off tab:** the same box, between the tabs and the page, 24 above the content.
- **2d–4 The time off opened:** under "Approved by …" a line: person — accent-subtle, File01 in a white circle, "Upload your doctor’s note" / "Needed from day 3 of your sick leave." + Upload; manager or admin — Mist, "Doctor’s note" / "Not uploaded yet. We asked Rūta on Wed 2 Dec." + chip Waiting; uploaded — the file name in the accent, "Uploaded Thu 3 Dec · also in Rūta’s Documents" + chip Uploaded.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading / Error | Those of the screens it sits on | — |
| Empty | No rule on the policy, or time off shorter than N days: nothing is shown or asked | — |
| No permission | The manager sees 3 and 4; the file itself follows Documents rights | TT-29c-NoteManager |
| Normal |  | TT-29a-NoteAsk, TT-29g-NoteRequestHome, TT-29f-NoteRequestDocs, TT-29h-NoteRequestTimeOff, TT-29b-NotePerson, TT-29d-NoteUploaded |
| Long content | Overdue: the built request box and Do card states (amber "Due …", then Overdue) — nothing new | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Upload | Any of the four places | The built upload for a request (R08): no folder or category asked; the task closes when the file is filed | No |
| The file name | 4 | Opens the preview | No |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-doctors-note/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
None.

## New components
None — RequestBox, the Do card and the tab row exist. New: a dot on a profile tab.

## Notes
Nothing happens by itself if the note never comes (decided): the request stays open and the reminder email goes out once a day.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** the Request time off window, the time off opened, the person’s Documents and Time off tabs, Home.
- **Differs from the design:** the daily email’s second-day words are ours. Whoever may not open the person’s documents sees that the note has come, not the file.
- **Images of the real screen:** none yet.
