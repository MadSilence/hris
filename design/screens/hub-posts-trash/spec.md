---
status: built
screen: hub-posts-trash
owner: Ulia (design) · drawn with Claude
updated: 2026-12-31
---

# Manage hub › Posts: the trash

## What it is for
A deleted post can be found where posts are, not only from the Handbook.

## Where it lives
Company hub › Manage hub › Posts, left of the search. Seen by whoever can bring back something (the same list as on the Handbook, `HubRemovedService`).

## Layout
**Trash {n}**: `delete-02` icon, 14/20 500, count in tertiary, 36 high, 16 from the search. The same link as on the Handbook page (`hub-archived-trash`, T1). {n} counts posts and pages, as there.

The page in the picture is the new Posts design: chips, rows in one card, full width, actions at the far right. On a very wide screen the content stops growing at a set maximum and stays left-aligned. That design comes with the Settings package. Until then, put the link into today's Posts page, beside its search.

## States
| State | What the reader sees |
|---|---|
| Something in the trash | the link with its count (PT1) |
| Trash empty | no link, as on the Handbook page |
| Loading, empty, no results, error, no permission | those of the Posts page; the link shows once its count is known |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Trash | Posts | opens the hub trash window that exists (`hub-archived-trash`, T3) | no |
| Delete a post | ⋯ | the question as built, without quotes; toast "{title} moved to trash" | yes |

## Words
Trash · {title} moved to trash

## Changes to SPEC
None.

## New components
None.

## Frames
Drawn at 1710 × 1112. Every element is measured. Measurements win over the picture; this spec wins over the export. The sidebar, the AI tab and the page around the change are the approved ones and are not part of it.

- `PT1-PostsTrash`: picture `images/PT1-PostsTrash.png` (2×: `../../renders-2x/hub-posts-trash/PT1-PostsTrash@2x.png`), page `export/PT1-PostsTrash.html`, values `../../measurements/hub-posts-trash/PT1-PostsTrash.md`.

## Built
Company hub › Manage hub › Posts, left of the search. It opens the trash window the handbook has. Walked in a browser at 1440 wide, not laid over its frames.
