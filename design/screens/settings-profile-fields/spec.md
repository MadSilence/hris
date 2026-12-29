---
status: built
screen: settings-profile-fields
owner: Ulia
updated: 2026-12-22
---

# Settings › Profile fields

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin shapes what a profile holds: sections and fields in profile order, their types, what is required, sensitive or hidden.

## Where it lives
Settings › Organization › Profile fields. Long page — uses the floating save bar (SP7d, SP7e).

## Layout
- One settings sheet: section name (with its icon) on the left, its fields on the right **in profile order**, looking like the section on a profile (PF1 — every section and field noddo ships).
- Add a field in place (PV2): type a name, Enter, next; the **type is guessed from the name**; otherwise pick it. Changing the type: the compact grid of every type (PF2a). How each type reads in the list: PF3.
- Opened field (PT00): name, type, Required; the rest under "More settings". By default a field is not required, sensitive or unique. Per type: PT01–PT18 (Number shows decimals and unit right away; Multi select pick at least/at most under More settings; no defaults prefilled for phone code or country). Delete bottom-right with Duplicate next to it.
- Select options: round chips for one choice, square-ish for several (in Settings previews only); colours optional, light palette, the "no colour" swatch crossed out, 10 colours (PT06b, PC-ListA, PC-ProfileA). Options never wrap — fewer pills, then "+N".
- Sections: Add section (PS1, icon picked next to the name), editing a section (PS2), built-in field (PS3: can be moved and made required, nothing else), deleting a filled field (PS4) and a section (PS5, a lone bin bottom-left). Sections are always open.
- Templates (PM1, PM1b, PM2): header button "Templates"; whole sections and single fields; picked fields can go to different sections in one go.
- Sensitive = a **lock** (section or field); hidden built-in field stays in place, faded, "Hidden" at the end (PH1); Hide is an eye button (PH4, PH4c).
- Search PQ1, nothing found PQ2, loading PQ3, error PQ4, view only PQ5, AI panel PQ6.

Rules for every Settings page (Ulia, 17–22 Dec):
- Settings pages **never autosave**. Changes are kept only by **Save**, which is always shown on the page and just says "Save" (people may press it again to be sure).
- Saving shows noddo's **nodding ring** inside the Save button (never a spinner); then the line beside it says "All changes are saved."
- Ordinary pages keep the Save row **inside the card** (bottom of the sheet). Only long pages (Profile fields, Roles and access) use the floating save bar — see `FIXES.md` SB-1.
- The top-left of a Settings page is a **nested trail** of the whole path (Settings › Offices and legal entities › Vilnius office) — only in Settings; the rest of the product keeps "‹ back".
- Every button that **creates** something starts with the plus icon (`add-01`, 18): Add office, Add team, Add department, Add family… Buttons that don't create (Save, Try again) have none (AP-1).
- Every dropdown field is its own search (DS-1): click → cursor in the field, type to filter, never a search row inside the list.
- Dialogs open centred; the sidebar is dimmed under them too. Only a ✕ when there is no Cancel; a click outside closes a dialog with no unsaved input.
- Success toasts: green check, no period at the end.
- Empty, nothing-found and error states sit in the centre of the free area.
- Could not load: only the message (illustration, title, line, Try again) — no tabs or toolbar.
- View only: the page as is, without the actions the person can't do (no disabled buttons — the action is left out).
- With the AI panel open the content re-centres in the space left; widgets never stretch.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-profile-fields/`, every element measured in `../../measurements/settings-profile-fields/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| SP7d-BlurLow | Save bar · Profile fields — a centred rectangle; the list blurs under its lower half | `images/SP7d-BlurLow.png` |
| SP7e-End | Save bar · Profile fields — scrolled to the end: the bar sits under the card | `images/SP7e-End.png` |
| PF1-AllSections | 1 · Every section with every field noddo ships, in profile order — the whole page | `images/PF1-AllSections.png` |
| PV2-AddInCard | 2 · Adding: type a name, Enter, next; the type is guessed from the name | `images/PV2-AddInCard.png` |
| PF2a-TypeGrid | 3 · Changing the type: every type at once, a compact grid | `images/PF2a-TypeGrid.png` |
| PF3-EveryType | 4 · A section the company added, one field of every type: how each reads in the list | `images/PF3-EveryType.png` |
| PT01-Text | Text — opened: what can be set | `images/PT01-Text.png` |
| PT02-Longtext | Long text — opened: what can be set | `images/PT02-Longtext.png` |
| PT03-Number | Number — opened: what can be set | `images/PT03-Number.png` |
| PT04-Money | Money — opened: what can be set | `images/PT04-Money.png` |
| PT05-Date | Date — opened: what can be set | `images/PT05-Date.png` |
| PT06-Select | Select — opened: what can be set | `images/PT06-Select.png` |
| PT07-Multiselect | Multi select — opened: what can be set | `images/PT07-Multiselect.png` |
| PT08-Checkbox | Checkbox — opened: what can be set | `images/PT08-Checkbox.png` |
| PT09-Email | Email — opened: what can be set | `images/PT09-Email.png` |
| PT10-Phone | Phone — opened: what can be set | `images/PT10-Phone.png` |
| PT11-Link | Link — opened: what can be set | `images/PT11-Link.png` |
| PT12-Address | Address — opened: what can be set | `images/PT12-Address.png` |
| PT13-Country | Country — opened: what can be set | `images/PT13-Country.png` |
| PT14-Language | Language — opened: what can be set | `images/PT14-Language.png` |
| PT15-Timezone | Time zone — opened: what can be set | `images/PT15-Timezone.png` |
| PT16-Currency | Currency — opened: what can be set | `images/PT16-Currency.png` |
| PT17-Person | Person — opened: what can be set | `images/PT17-Person.png` |
| PT18-Groupoffields | Group of fields — opened: what can be set | `images/PT18-Groupoffields.png` |
| PT00-JustOpened | A field just opened: name, type and Required; the rest folded under More settings | `images/PT00-JustOpened.png` |
| PT06b-ColoursLight | Select · option colours A: light, the dot opens the palette | `images/PT06b-ColoursLight.png` |
| PC-ListA | Colours A (light) in the Profile fields list | `images/PC-ListA.png` |
| PC-ProfileA | Colours A (light) on a profile | `images/PC-ProfileA.png` |
| PS1-AddSection | 1 · Add section: a new section at the end, its name typed right there | `images/PS1-AddSection.png` |
| PS2-SectionOpened | 2 · Editing a section: a click on its name lets you rename it, change its icon, make it sensitive or delete it | `images/PS2-SectionOpened.png` |
| PS3-SystemField | 3 · A built-in field opened: it can be moved and made required, nothing else | `images/PS3-SystemField.png` |
| PS4-DeleteField | 4 · Deleting a field people have filled in | `images/PS4-DeleteField.png` |
| PS5-DeleteSection | 5 · Deleting a section the company added | `images/PS5-DeleteSection.png` |
| PM1-Templates | 6 · Templates: ready sections, by category | `images/PM1-Templates.png` |
| PM1b-TemplatesFields | 6b · Templates: single fields — each picked field chooses its own section; all added at once | `images/PM1b-TemplatesFields.png` |
| PM2-TemplateAdded | 7 · The section added at the end, its fields tinted until the toast goes | `images/PM2-TemplateAdded.png` |
| PQ1-Found | 1 · Search: only the matching fields, in their sections | `images/PQ1-Found.png` |
| PQ2-NothingFound | 2 · Nothing found | `images/PQ2-NothingFound.png` |
| PQ3-Loading | 3 · Loading | `images/PQ3-Loading.png` |
| PQ4-Error | 4 · Could not load | `images/PQ4-Error.png` |
| PQ5-ViewOnly | 5 · Can see, can’t change | `images/PQ5-ViewOnly.png` |
| PQ6-AIPanel | 6 · With the AI panel | `images/PQ6-AIPanel.png` |
| PH1-LockHidden | A · Sensitive = a lock; a hidden field stays in place, faded, “Hidden” at the end | `images/PH1-LockHidden.png` |
| PH4-HideSwitch | Hide · A, shown: an open eye — the field is on profiles; hovering says “Hide” | `images/PH4-HideSwitch.png` |
| PH4c-Hidden | Hide · A, hidden: a crossed eye, pressed — the field is off profiles; hovering says “Show” | `images/PH4c-Hidden.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Enter after a field name | section | adds the field with the guessed type | no |
| Delete field with data | opened field | confirms with how many profiles lose the value | yes |
| Delete section | section | confirms | yes |
| Save | floating save bar | saves every change at once | no |

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15); tall frames are whole pages.

## Changes to SPEC
- Floating save bar with a backdrop blur (see FIXES SB-1) — the only backdrop blur in the product.
- Lock icon for sensitive, eye button for hide.

## Open questions
None.

## Note on the sidebar in the pictures
The sidebar in these frames is a stand-in: build with the product's real sidebar and its current order (Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows).

---

## Built
Laid over the frames at 1710 × 1112 in the main states and windows; 1470 × 956, loading, error and the AI panel not compared. Differences from the frames:
- A window with Cancel has no ✕.
- *Templates*: the search is at the right, a section’s number of fields in its corner, a field’s type beside its name.
- A built-in field with no more settings has no *More settings*.
- Built so: a file is the Document type (`document-field`); a default value, least and most, a pattern and a section's description leave
  the page; deleting a filled field happens with Save, and the window says so.
- Sections are not reordered by hand, and the export has no button: neither is drawn.
- *Document* in a template is a Link until there is a File type.
- The options of the templates' lists, the section icons, two of the gender options and the relationships are ours.
- A person field is not offered inside a group.
- **26 Dec, the type menu (SG1c):** *Group of fields* on a last row of its own with its hint; Document stays in the grid.
