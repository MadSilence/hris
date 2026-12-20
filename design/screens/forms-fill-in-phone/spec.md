---
status: built
screen: forms-fill-in-phone
owner: Ulia
updated: 2026-12-15
---

# Filling in a form on a phone

The phone layout of `forms-fill-in` — read that spec first; everything not said here is the same.

## Layout (390 × 844)
- Header 56 high: back arrow · the form's icon tile · the form's name · "Due {Fri, 18 Dec}".
- The tinted page; one column with 16 px side margins; cards keep their radius, with 16 px inner side padding (the header card's band runs edge to edge of the card).
- Form title 24/30.
- Yes / No buttons share the row's width. Scale pills as on desktop.
- File question: "Choose a file" (no "Drop a file here or").
- **Submit** full width, 48 high, at the end of the form.

## States
| State | Image |
|---|---|
| Top of the form | D6a |
| End of the form | D6b |
| Submitted | D6c |
| Required answer missing, wrong value, closed form | As desktop (`forms-preview` P3, `forms-fill-in` D3, D4a, D4b) in this column |

## Words
See `words.md`. New here: "Choose a file".

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** the answer page at 390. Code: `components/modules/forms/fill/`.
- **Differs from the design:** Submit is full width but 36 high — a button's height is the system's, not set per page.
- **Images of the real screen:** in `built/`: D6a at 390, on the sample company.
