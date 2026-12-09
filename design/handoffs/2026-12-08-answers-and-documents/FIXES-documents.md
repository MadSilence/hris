# Documents — drag a file into a folder, and a new folder while uploading

Approved by Ulia, 8 Dec 2026. Screens: `screens/documents-tab/` (D1–D4: export, images, spec, words), values: `measurements/documents-tab/`. Built on the existing documents-tab screens (M3 upload, T06 move, V2 list) — everything not named here stays as built.

## § 0 Fix first
Nothing broken — these are two additions.

## § 1 Drag an uploaded file into a folder (D3, D4)
- Today a folder tile takes files dropped from the computer; **an uploaded file in the list can now be dragged onto a folder tile** too.
- While dragging: the row stays in place at 40 % opacity; a ghost of the file (file-type tile + name, white, radius 8, `--shadow-4` — SPEC § 7 "dragged item") follows the pointer; the folder tile under the pointer is the drop target — `--accent-subtle` fill and a 1.5 px dashed `--accent-ring` line **around the whole folder shape, its tab included** (SPEC § 4.4, drop target).
- Several selected rows drag together (the ghost says "3 files").
- On drop: the file leaves the current list, the tile's count grows, the "Not in a folder" count drops; a toast "Moved to {Folder}" with **Undo**.
- **The toast sits bottom-left of the content** — 24 from the sidebar's edge and 24 from the bottom — like every toast in the product, not in the centre.
- Dropping back on the list or pressing Esc cancels; nothing moves.
- Who may: the same people who may use Move to… today.

## § 2 A new folder while uploading (D1, D2)
- The Upload dialog's **Folder** menu ends, after a divider, with **"New folder…"** (accent text, a dashed plus tile). **No fill at rest**; it takes the menu's hover (accent-subtle) only under the pointer or the keys, like every menu item.
- Picking it turns the Folder field into a name field, focused, the folder icon in grey; under it the hint "New folder — it’s created with the upload." and the link **"Pick an existing one"** (back to the menu).
- The folder is created only when Upload is pressed, with the default colour and icon (the first unused, as New folder does today); its look can be changed later from the tile's ⋯ › Icon and color.
- An empty name: "Name the folder" under the field on Upload; a name that exists: "There’s already a folder called {name}" — the button is never disabled.
- The drop zone in the dialog is 220 high, so the list of picked files under it always shows whole.

## Words
New folder… · New folder — it’s created with the upload. · Pick an existing one · Moved to {Folder} · Undo · Name the folder · There’s already a folder called {name} · 3 files
