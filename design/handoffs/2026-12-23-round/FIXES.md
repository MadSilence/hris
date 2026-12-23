# Fixes — 23 Dec 2026

Everything decided since the 22 Dec packages that is not a new screen. Each item says what is there now and what it must be. Screens that go with an item are in this folder (`screens/time-off-footers/`) or in `../2-screens/`.

Product-wide rules that apply to every item: buttons are never disabled; a menu item is never disabled (Q-126); toasts and one-sentence lines have no period; US spelling, sentence case; only Hugeicons Stroke Rounded, stroke 1.75.

## § 0 Fix first

- **OZ-1 · Org chart pinch zoom on a trackpad barely zooms.** [severity 2 · functional]
  Now: a two-finger pinch on a MacBook trackpad moves the zoom only a little, so getting from the whole company to one team takes many pinches.
  Must be: the zoom follows the pinch directly, like Figma or a map. On a `wheel` event with `ctrlKey`, scale by `exp(-deltaY × k)` per event (not a fixed small step), centred on the point under the fingers. A full pinch across the trackpad goes roughly from "fit to screen" to 100 %. Mouse wheel with ⌘/Ctrl and the + / − buttons keep their steps. Check on Organization › Org chart (People, Teams, Departments).

## § 1 Differences and changes

- **TO-F · Time off windows: Cancel and the main action together on the right.** [3 · visual]
  Now: these windows have Cancel alone on the left and the main action on the right.
  Must be: "Cancel · {action}" together on the right, gap 8 (rule of 14 Dec: extra actions such as Reset or Delete sit on the left; Cancel alone never does). A "{n} changes" count, where there is one, stays right before Cancel. Nothing else in these windows changes. Frames (fixed in place, all still approved): TB-00-Name, TT-05b-ChangeEdited, TT-25a-EditSaveDraft, TT-28c-BusyAddNobody, TT-28d-BusyAddFew, TT-28i-BusyAddFewDates, TT-35a-BusyEdit, TT-35g-BusyAddErrors, TT-38a-Air13BusyFew-Scaled, TT-38b-Air13BusyFewDates-Scaled → `screens/time-off-footers/` (spec, words, exports, pictures, measurements). Check every other Time off window footer the same way.

- **FC-1 · Filter: values that have a chip in the product show as that chip.** [2 · ux]
  Now (Organization › Filter › Status is …): the value list is plain text "Joining / Active / Inactive".
  Must be: each option shows the same status chip as the table's Status column (shared status chip: colour, icon, words), in the open list and in the picked value. This extends the approved filter rule (FILTER-PRODUCT-WIDE, N09b: value lists with colours show the marker in the option and in the picked value) to every field whose values are chips: Status, Account status, request status, leave kinds, tags. Row height, hover and the tick for the picked one stay as built.

- **LS-1 · Roles: "Single sign-on" becomes "Login and SSO".** [2 · functional]
  Goal: a company can give its IT people login settings only, without the rest of company settings (e.g. a role "IT" = the default employee rights + this one row).
  - Roles and access: the row "Single sign-on" is renamed **Login and SSO**, hint "Ways to log in, two-step login, SSO". Levels: Manages only, Company column. (Settings package RK02, RK02b, RK02d: row "Billing, Login and SSO, Integrations".)
  - The right covers the whole Settings › Login and SSO page: ways to log in, two-step login rules, session length and remembering a device, single sign-on setup, provisioning.
  - **Task:** today `/settings/tech/login-and-sso` requires `SETTINGS.GENERAL`. It must open for a person with the Login and SSO right (`SETTINGS.IDENTITY` or a renamed resource) without Company settings. The login rules on that page (two-step login, sessions) move from `SETTINGS.GENERAL` to the same right. A person who has Company settings but not Login and SSO does not see this page.
  - No ready-made "IT" role template; role templates come later.

- **OL-1 · Org chart: the line under a team (Q-123.7).** [3 · content]
  When a team is shown on the org chart, keep only the line "**{team}** · {n} people from {n} departments" (no period). The lines about people inside folded branches go.

- **LI-1 · Option lists (Q-123.4).** [3 · content]
  - Gender: Woman · Man · Non-binary · Prefer not to say · Other. Other is just Other, no text field.
  - Pronouns: she/her · he/him · they/them · Prefer not to say · Other. Other is just Other, no text field.
  - Emergency contact relationship: Partner · Parent · Child · Sibling · Friend · Other (Spouse goes; it is the same as Partner). Other opens a text field that keeps the person's own words.
  - Contract type (template): Permanent · Fixed term · Freelance — keep.
  - Health insurance (template): keep.
  - Pension plan (template): Basic · Extra · None.
  - Dietary needs (template): Vegetarian · Vegan · Kosher · Halal · Gluten free · Lactose free (Kosher always before Halal).
  - Language level (template): Elementary proficiency · Limited working proficiency · Professional working proficiency · Full professional proficiency · Native or bilingual proficiency.
  - Sizes (T-shirt, hoodie): XS · S · M · L · XL · 2XL · 3XL · 4XL.
  - **Task:** Pronouns get two new values (Prefer not to say, Other); Gender drops "Another gender" for "Other"; the relationship "Other" keeps a text value.

- **PS-1 · Probation status values (Q-117.12).** **Task:** add **Extended** and **Failed** probation statuses to the backend, Extended set on its own when the end date moves later (with the old end date kept for "from {date}"), and a "set by hand" flag so a status picked by hand is no longer changed by the end date. Screens: `../2-screens/screens/probation-status/`.

- **TK-1 · Tokens (Q-61).** `../2-screens/tokens.css` and `tokens.json` (copies here) now carry the nine presets and `--band-tint`. Values for the new presets are worked out exactly as `lib/theme/accent.ts › deriveAccentInputs()` does, so nothing changes on screen; the code can stop deriving them.

## § 2 New screens (approved, ready)

| Screens | Folder | Answers |
|---|---|---|
| Position history window, all states | `../2-screens/screens/position-history/` | Q-103 |
| Team lead role and row | `../2-screens/screens/team-lead/` | Q-116.2, Q-116.3 |
| Document field type | `../2-screens/screens/document-field/` | Q-117.1 |
| Hide a built-in section | `../2-screens/screens/hide-built-in-section/` | Q-117.8 |
| Probation status | `../2-screens/screens/probation-status/` | Q-117.12 |
| Delete a hub section | `../2-screens/screens/hub-delete-section/` | Q-120.2 |
| Handbook Archived and Trash | `../2-screens/screens/hub-archived-trash/` | Q-120.1, Q-120.3, Q-120.4 |
| "No level" row | `../2-screens/screens/role-no-level/` | Q-123.3 |
| Also off on these days | `../2-screens/screens/time-off-also-off/` | Q-124 |
| A menu item that can't be done | `../2-screens/screens/menu-item-why-window/` | Q-126 |
| Archive and delete in Settings | `../2-screens/screens/settings-archive-delete/` | Q-114 |
| Time off window footers (fix) | `screens/time-off-footers/` | TO-F |
