---
status: built
screen: documents-upload-visible
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Upload: Visible to {first name}, Category, the toast

Board: "noddo · Documents" › page "★ New — for review". All three frames have a green Done sticky. Frames 1440×932 (the Documents board size).
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `UP-A-VisibleSwitch` — `images/UP-A-VisibleSwitch.png`, 2× `renders-2x/UP-A-VisibleSwitch@2x.png`, page `export/UP-A-VisibleSwitch.html`, values `measurements/UP-A-VisibleSwitch.md`

The measurements win over the picture; this spec wins over the export.

## UP-A · Upload: "Visible to {first name}" switch — status: ready
Decided 21 Dec (UP-1). Changes only the "Who can see" part of the approved upload window (M3 / X05, shipped).
- The "Who can see" label and the two-option segmented control are **removed**. In their place, a plain switch row: switch 32×20 (on = `--accent`, knob white 16) + label "Visible to {first name}" 14/20 500 `--text-primary`, gap 12. No frame, no hint line.
- **On by default.** Off = the files are hidden from the person (only people with access to their documents see them), as the old "Hidden from {name}" did.
- The drop zone is 200 high so the file list fits in the window without being cut.
- Everything else as M3/X05: Folder · Category (optional) · Valid until (optional) · Cancel · Upload {n} files.

## UP-2 · After upload (build as already drawn)
- The live upload window has **no Category field** → add it as drawn (Category (optional), "No category").
- After Upload the window closes with no feedback → the success toast (no action, no period): one file — "{file name} uploaded" (the approved wording of documents-requests R7d); several — "{n} files uploaded" (same pattern, new string).

## Changes to SPEC
None.

## Built
- **Where to see it:** A person's Documents › Upload.
- **Differs from the design:** One's own upload has no *Visible to* switch (`(claude)/NEED_TO_DISCUSS.md` § 114). The Category field shows only when the company has categories.
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
