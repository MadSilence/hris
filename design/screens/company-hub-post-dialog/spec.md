---
status: built
screen: company-hub-post-dialog
owner: Ulia (design) · drawn with Claude
updated: 2026-11-30
---

# Company hub › one news post, opened in a dialog

Added 2026-11-30 — approved by Ulia (every frame has a green "Done" sticky on the board "Company hub — concept", page "★ New — for review"). **Replaces** `company-hub` spec § "One post (`/hub/news/{id}`)" — the separate post page goes.

## What it is for
Anyone reading the hub opens a news post to read it in full, saves it for later, and closes it to be back exactly where they were. The News list stays a list (no feed — Ulia, 30 Nov).

## Where it lives
- Clicking a post anywhere (Company hub › News column, All news, Home widgets, Saved, search) opens it in a **dialog over the page you were on**. Closing (×, Esc, click on the scrim) returns to that page with its scroll.
- The link `/hub/news/{id}` (shared, from an email or notification) opens the dialog **over the News list** (`/hub/news`).
- Who sees it: whoever the post's audience includes (as today, `company-hub-manage`). No access → the product's private page (as the hub today).

## Layout — desktop (`images/N1-PostImage.png`, 1440 × 900 board)
- **Scrim** Ink 40 % (`rgba(11,11,12,.4)`).
- **Dialog** 800 wide (SPEC § 13.7 large dialog), radius **20**, white, shadow-3 (`0 8px 32px rgba(11,11,12,.14)`), centred. It grows with its content up to the window minus 32 above and below; then the content scrolls **inside** the dialog, with the 24 px fade at the bottom while there is more (product rule QA21: `mask-image: linear-gradient(#000 calc(100% - 24px), transparent)`).
- **Top:**
  - With an image: the post's image full width, **800 × 340**, `object-fit: cover`, top corners radius 20.
  - **Without an image** (N2, N6): a band **200 high** in the post's tag tint (e.g. Ocean `#E4EBF2`), with the post's own icon — the one picked when the post was written (e.g. Hugeicons `MegaphoneIcon`, as measured on N2) — **48**, stroke 1.5, in the tag's ink (e.g. `#14426B`; never the accent), bottom-left, padding 0 40 28. No date, no illustration.
- **Close ×:** white circle **36**, 1 px `--border-divider` #EAEAEC, Hugeicons `Cancel01Icon` 20 (drawn by hand on the board — use the Hugeicons one) `--text-secondary` #45454A, **16** from the top and the right of the dialog. It stays in place while the content scrolls (the image scrolls away under it — N3b).
- **Body** padding **32 40 40**:
  1. **Title row:** title Inter Tight **36/44 600** Ink, letter-spacing −0.02em, wraps freely (N7: any number of lines). **Save** on its right, 16 from the title, aligned to the title's first line: icon button **36**, no border, no fill, radius 8 (`--radius-control`), Hugeicons **`Bookmark02Icon`** (bookmark-02) 20, stroke 1.75, `--text-secondary`; hover fill Mist #F3F3F5.
  2. 16 below: **author row** — avatar 22 (photo or initials), name 14/20 400 #45454A, job title 12/16 #6B6B70 (8 after the name), date 12/16 #6B6B70 16 after the job title ("29 Nov"; the year only for another year).
  3. 24 below: **text** 15/26 400 #45454A, max width 720, paragraphs 16 apart; links in the accent; images in the text full width of the column, radius 12.

## Layout — phone (`images/N8-Phone.png`, 375 × 812)
A bottom sheet: from **44** under the top of the screen to the bottom, radius 20 on the top corners only, shadow level 3, grab handle 36 × 4, radius 2, white 80 % over the image (#DADADF over a white top), centred, 8 from the top. Image 375 × 210 (or the 200 band, full width). Body padding 20; title Inter Tight **28/34 600** with Save on its right; author row as desktop; text 15/26. Swipe down or tap the scrim closes it.

## States
| State | What the reader sees | Image |
|---|---|---|
| Post with an image | Image 800 × 340, title + Save, author row, text | N1 |
| Saved | `bookmark-02` filled with the accent (fill and stroke `--accent`, as the hub's saved rows, company-hub A17); toast **"Saved"** with the green check-circle and **Undo** (accent, 500) at the bottom-left of the content area (x = content's left edge + 24, 24 from the bottom), 44 high, white, 1 px #EAEAEC, radius 10. Pressing Save again removes it: toast **"Removed from saved"**. | N1b |
| No image | The tag-tint band with the post's icon (see Layout) | N2 |
| Long post | The dialog is as tall as the window allows (32 above and below); content scrolls inside; fade at the bottom | N3 |
| Long post scrolled to the end | The image has scrolled away; × still at the top right; no fade at the end | N3b |
| Loading | Under 0.3 s: nothing. 0.3–2 s: the NodRing in the dialog's centre. Past 2 s: a skeleton in the post's shape (image area, two title bars, Save circle, author row, four text lines), Mist #F3F3F5 with shimmer. × works at once. | N4 |
| Couldn't load | `ErrorState` (something-broke, M) centred in a dialog **420** high: "We couldn’t load this post" / "Nothing is lost. Try again in a moment." + secondary "Try again" | N5 |
| Title only (no text, no image) | The band, title + Save, author row; the dialog ends 40 under the author row | N6 |
| Very long title | Wraps freely over as many lines as needed; Save stays on the first line | N7 |
| Phone | Bottom sheet | N8 |
| No permission | The product's private page ("This page is private" / "Ask an admin for access." / Go to home · Go back), never the post | — (existing) |

## Actions
| Action | Where | Result | Confirm |
|---|---|---|---|
| Open | Click a post anywhere | Dialog over the current page; URL becomes `/hub/news/{id}` (Back closes it) | No |
| Close | ×, Esc, click on the scrim, browser Back | Back to the page under it, same scroll | No |
| Save / Unsave | Bookmark next to the title | Toast "Saved" + Undo / "Removed from saved" | No |
| Try again | Error state | Reloads the post | No |

## Words
Save · Saved · Undo · Removed from saved · We couldn’t load this post · Nothing is lost. Try again in a moment. · Try again · Close (aria-label of ×). Dates "29 Nov".

## Values
Every element of every frame is measured in `../../measurements/` (position, size, font, colour with its token, radius, padding, shadow, Hugeicons name) and cropped in `../../components/`. A number there wins over the picture. The list behind the scrim on the boards is the existing News page and is not part of this screen (its search reads "Search", DQ-04).

## Changes to SPEC
- § 13.7: the post dialog uses radius **20** (the panel radius), as the request window and Notes' task dialog.
- § 5: save button = bare `bookmark-02` icon button, no border (was a secondary icon button with a border on earlier boards).

## New components
`PostDialog` (desktop dialog + phone sheet) built from the existing Dialog, Toast, EmptyState / ErrorState, Skeleton, Avatar.

## Open questions
None.

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:** click a post anywhere — Company hub › News, All news (`/hub/news`), Saved, the hub's ask box, the
  quick search, a notification in the Inbox, "View" on the "Published" toast — or open `/hub/news/{id}` directly.
  `components/modules/hub/reader/PostDialog.tsx` (`PostDialog`, `PostDialogRoute`); the routes are a Next.js
  intercepting + parallel route: `app/(app)/@modal/(...)hub/news/[id]/page.tsx` (`(...)`, from the root: `(.)` caught only a move from a sibling such as `/hub`, and from `/tasks` or Home the router crashed with "initialTree is not iterable" — walk 2026-11-30) catches a move inside the app and draws
  the dialog over the page one was on (Back or × returns to it at its scroll); `app/(app)/hub/news/[id]/page.tsx` is a
  direct load — the News list with the dialog over it, × leaves the News list. The old post page is gone. Built
  2026-11-30 (the 30 Nov round, C1–C3). Walked 2026-11-30 and 2026-12-02: over News, `/tasks` and
  Home; from quick search, Saved, an Inbox notification and the "Published" toast's View; a cover, a long title, a
  deleted post. The phone sheet (N8) needs a phone and is owed (`(claude)/testing/CONFIGURATION_REQUIRED.md` 4.8).
- **States:** N1–N8 are all built: the cover 800 × 340 (210 on a phone) or the 200 band; Saved with "Saved" /
  "Removed from saved" and Undo (a reversal, the product's Undo toast); the inner scroll with the fade; loading —
  nothing, the ring at 0.3 s, the skeleton at 2 s, × from the first moment; the error in a dialog 420 high; title only;
  a long title wrapping with Save on its first line; the phone sheet with its grab handle, closed by a swipe down from
  the top. No access is the product's private page inside the dialog ("This page is private" · Go to home · Go back,
  which closes it); a deleted or unpublished post the hub's "This page is gone" the same way.
- **Differs from the design:**
  - **The band's icon and tint:** a post has no icon or colour of its own in the data (posts have no type, company-hub
    FIXES Q1), so every post without an image shows the megaphone on Ocean, as N2 draws it. When posts get an icon
    and a colour, the band takes them.
  - **Radius 20** as the spec says (the panel radius); Q-73 on the simple window's 24 is still open.
  - The toast sits where every toast of the app sits — 32 in from the content's left edge and 32 from the bottom (T09,
    DT17), not 24.
  - The fade follows the shared rule (the designers' rules of 30 Nov): it also shows at the top once the post has scrolled
    (more above), and not at the end (N3b).
  - The text column is the post's own `HubDocumentView`: images in it take radius 12 here, as drawn (16 on a handbook
    page).
- **Images of the real screen:** `built/` — N-Dialog at 1710 and 1440, a post with no cover over News (2026-12-02, the demo company, signed in as its owner: the account line's own address is shown as `owner@example.com` in the picture).
