---
status: built
screen: public-holidays-home-address
owner: Ulia
updated: 2026-12-22
---

# Public holidays — asking for the home address

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
When calendars go by the country people live in, noddo needs everyone's home address. It is never asked when a person is added; it is asked of the person, in a task.

## Where it lives
Who gets what › By country (the Ask window), the onboarding template editor, the person's Home and Tasks, and one email.

## Layout
- **Add person does not change**: a first and last name are enough. No country field there.
- **Ask window** (2a-2), 560 wide: "Ask {n} people for their home address?" · "Each gets a task in noddo and an email. The calendar changes as soon as the address is there." · the people (avatar, name, job) · Cancel · **Ask {n} people**.
- **Onboarding template** (2a-5): the approved task window of the template editor, type Fill in fields. **Home address** is the first field and has a lock instead of ×; its tooltip: "Needed for public holidays by country". Nothing else changes.
- **Home of the new person** (2a-6): the task "Fill in your details" stands in "Next for you" as any task.
- **The task window for a new person** (2a-7): the approved task window (see `2-task-window-due-line`). The group **Home address** comes first: **Country** (hint under it: "Your public holidays follow this country.") · **City** + **Postal code** on one line · **Street and house**. Then the task's other fields. **Emergency contact** is a group, as in Personal info: Name · Relationship · Phone · Email · Comment.
- **The task for someone who already works here** (2a-8): title "Add your home address", no process label on top, "Due {date}", the same three address lines, **Save and mark done**.
- **Email** (47): built as the approved reminder email (`reminder-email-picture`), kind Document/reminder. Subject and heading "Add your home address"; text "Acme gives public holidays by the country people live in. **Your address is missing**, so for now you have the holidays of Lithuania."; button **Add address**; small print "You can change it later in your profile."; footer "… You get this because Acme asked for your home address." Picture: a pin in a soft accent circle and two grey lines on the sheet — no words.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-home-address/`, every element measured in `../../measurements/public-holidays-home-address/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 2a-2-AskAddress | 2a-2 · People with no home address — ask them all at once | `images/2a-2-AskAddress.png` |
| 2a-5-TemplateTask | 2a-5 · Nothing to set up: the onboarding task already asks for the home address — noddo only keeps that field from being taken off | `images/2a-5-TemplateTask.png` |
| 2a-6-HomeTask | 2a-6 · The new person’s first day — the task is on Home | `images/2a-6-HomeTask.png` |
| 2a-7-HomeAddressNew | 2a-7 · The new person fills it in — the home address comes first: country, city and postal code, street | `images/2a-7-HomeAddressNew.png` |
| 2a-8-HomeAddressAsk | 2a-8 · Someone who already works here gets this task after Ask them — country, city and postal code, street | `images/2a-8-HomeAddressAsk.png` |
| 47-EmailAddress | 47 · Email after Ask them — built as the approved reminder email | `images/47-EmailAddress.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Ask {n} people | Ask window | each person gets the task "Add your home address" and the email | yes — this window |
| Save and mark done | the task window | the address is saved to Personal info; the person's calendar becomes their country's from that day; the task closes | no |
| Add address | the email | opens the task in noddo | no |

## Rules
- The country is the **Home address** field of Personal info (not "Based in" of the public profile).
- Until the address is there, the person has the company's calendar.
- The address order is fixed product-wide for this form: Country, then City and Postal code, then Street and house. Country is never apart from City and Postal code.

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word. Counts have both forms ("1 person" / "{n} people", "1 holiday" / "{n} holidays", "Add calendar" / "Add {n} calendars"). Sample names, dates and numbers are example data.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15) unless the table says otherwise.

## Changes to SPEC
None.

## New components
None: built from the Settings page layout, the list rows, the windows and the fields that exist.

## Answered after the package
Ulia, 22 Dec 2026.

- The four parts (Country, City, Postal code, Street and house) are used **everywhere the home address is edited**, the profile included. A second address line or a region somebody already has stays visible until they clear it.

## Open points
None.

---

## Built

- **Where to see it:** The task window, a person's profile, and an onboarding template's fill-in-fields task.
- **Differs from the design:**
  - Emergency contact is not filled in the window: a task that asks for it too opens the profile.
  - The fields stay the kit's 36 high, one under another where the window is narrow.
  - The joiner's link page does not show the address; the task waits for the first sign-in.
  - The Ask window says one sentence more, about people who cannot edit their address.
  - The task in a template also names who does it. The email’s button is a pill with an arrow.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
