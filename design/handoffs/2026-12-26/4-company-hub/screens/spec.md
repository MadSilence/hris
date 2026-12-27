---
status: ready
screen: manage-hub-settings-save
owner: Ulia
updated: 2026-12-26
---

# Company hub — Manage hub › Settings saves with Save

**Added 26 Dec 2026 — approved by Ulia.** Board "Company hub — concept" › "★ New" › HB-UX-SaveRow (Done). 1710×1112. Sidebar: build as shipped.

## What it is for
Manage hub › Settings said "Changes save automatically", while every Settings page saves only with Save (rule of 17 Dec). One way to save in the whole product.

## Where it lives
Company hub › Manage hub › Settings tab. People with the Company news / Handbook manage rights.

## Layout
- The sections as built (Who can post and edit pages, Must-read pages, Celebrations).
- Under the last section: a hairline, then the save row — status text left, primary "Save" right. Same component and states as Settings › Company (C01–C03).
- "Changes save automatically." and per-switch saving are removed.

## States
| State | What the reader sees | Image |
|---|---|---|
| At rest | "All changes are saved" · Save | HB-UX-SaveRow |
| Changed | "You have unsaved changes" · Save | — (as C01) |
| Saving | The nodding ring in Save, then "All changes are saved" | — (as C03) |
| Leaving with changes | "Save your changes?" (1-settings SG2a) | — |
| Others | Unchanged | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Save | save row | Saves every change on the tab | No |

## Words
| Where | Text |
|---|---|
| Save row | All changes are saved · You have unsaved changes · Save |
| Birthdays hint | People can still hide their own birthday in their preferences |

A one-sentence line has no period (rule of 22 Dec).

## Changes to SPEC
None.

## New components
None.

## Open questions
None.
