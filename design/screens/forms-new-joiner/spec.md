---
status: built
screen: forms-new-joiner
owner: Ulia
updated: 2026-12-15
---

# Forms — fill-in for a person with no account yet

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review").

## What it is for
A new joiner (preboarding or onboarding) gets a form before they have an account. They fill it in without logging in.

## Where it lives
A public link page, opened from the email "Fill in …" or from the person's preboarding page (the form is one of their tasks there). No code, no password. It is built like the documents signing link pages: no sidebar.

## Layout (N1; values in `measurements/forms-new-joiner/`)
1. **Company bar** on top (the link-page bar, company accent): company logo and name on the left, the **person's own name** on the right ("Kate Wilson" is the new joiner, not an admin).
2. **Form row** under it, white: back arrow (`ArrowLeftIcon`) → the person's tasks on the preboarding page; the form's icon tile, name, "Due {date}" when a due date is set.
3. **The form** — exactly the fill-in of `forms-fill-in` (14 Dec): the page is the light tint of the form's colour from edge to edge, the cards column centred, header card first. **Nothing lies over the header card: no fade, no gradient at the top.**
4. **Submit** (N2) at the end of the form, **on the left**, under the last card (primary, `Tick02Icon`).
5. **"Made with" + the noddo logo** at the bottom: it stands **directly on the form's tinted page**, centred, no white strip behind it. Logo rule: on a light page (always the case today: the page is a light tint) the grey logo `noddo-wordmark-grey.png`; if a page is ever dark, the white logo. It must always be readable.

## States
| State | What the reader sees | Image |
|---|---|---|
| The form | N1 (top), N2 (end with Submit) | N1, N2 |
| Sent | header card + "Thanks, your answers are in" with the green tick | N3 |
| Closed | header card + "This form is closed" / "It stopped taking answers on {day, date}." | N4 |
| Link out of date | bar + centred message: "This link doesn’t work" / "It may be out of date or already used. Open the newest email from {Company}, or ask them for a new link." (the signing pages' words) | N5 |
| Wrong value, file too big, a required one missed | as `forms-fill-in` D4a, D4b, P3 | 14 Dec |
| Loading | the fill-in skeleton under the bar | — |
| Phone | `forms-new-joiner-phone` N6 | N6 |
| noddo AI | does not exist here: no account, no AI tab | — |

## Actions
| Action | What happens | Confirms? |
|---|---|---|
| Submit | checks required answers as in `forms-fill-in`; then N3 | No |
| Back arrow | the person's preboarding tasks | No; typed answers are kept (as in `forms-fill-in`) |

After the person gets an account, the same form and its answers show on their profile's Forms tab like any other.

## Words
`words.md`.

## Changes to SPEC
None.

## Built
Built 15 Dec, walked in the app: `/preboarding/form/[taskId]?token=…`. The preboarding page shows "Fill in" on the task and opens this page; the band carries the joiner's full name. The link is the joiner's preboarding link, so a newer one replaces it; a dead one is the signing pages' "This link doesn't work".
