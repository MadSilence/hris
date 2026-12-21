---
status: built
screen: my-preferences-remove-password
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# My preferences: Remove password

Board: "noddo · My preferences" › page "New / for review", frames 52–54 (X1–X3), Done. Adds to the My preferences package shipped 16 Dec.
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `X1-RemovePassword-Page` — `images/X1-RemovePassword-Page.png`, 2× `renders-2x/X1-RemovePassword-Page@2x.png`, page `export/X1-RemovePassword-Page.html`, values `measurements/X1-RemovePassword-Page.md`
- `X2-RemovePassword-Window` — `images/X2-RemovePassword-Window.png`, 2× `renders-2x/X2-RemovePassword-Window@2x.png`, page `export/X2-RemovePassword-Window.html`, values `measurements/X2-RemovePassword-Window.md`
- `X3-RemovePassword-Confirm` — `images/X3-RemovePassword-Confirm.png`, 2× `renders-2x/X3-RemovePassword-Confirm@2x.png`, page `export/X3-RemovePassword-Confirm.html`, values `measurements/X3-RemovePassword-Confirm.md`

The measurements win over the picture; this spec wins over the export.

## 52 · X1 · "Remove password" on the page — status: ready
- In "Ways to log in" › Password: a quiet text button **Remove password** (`btn lnk`, 13 px) beside **Change password**.
- Shown **only while Google, Microsoft or SSO is connected** (someone with only a password can't remove it).

## 53 · X2 · The same in the Change password window — status: ready
- The same text button bottom-left in the Change password window footer; Cancel · Change password on the right.
- Password rule under New password is **one line**: "At least 12 characters" (Q-108: length only). A leaked password is an error under the field on Save (the product's existing string).

## 54 · X3 · Remove password — confirm — status: ready
- Window "Remove password": "From now on you’ll log in with Google. You can set a password again anytime." (the connected provider's name), a **Current password** field, Cancel · **Remove password** (primary, not red — nothing is lost).
- Wrong current password → the field error the Change password window already uses.
- After it: the Password row shows "Set a password" (as shipped, V17).

## Words (new or changed, for the whole area)
"Remove password" · "From now on you’ll log in with {provider}. You can set a password again anytime."

## Changes to SPEC
None.

## Built
- **Where to see it:** My preferences › Ways to log in.
- **Differs from the design:** Remove password asks step-up as well as the current password (`(claude)/NEED_TO_DISCUSS.md` § 119).
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
