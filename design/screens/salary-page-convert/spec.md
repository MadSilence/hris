---
status: draft
screen: salary-page-convert
owner: Ulia (design) · drawn with Claude
updated: 2026-12-10
---

# Salary page — money in one currency (Convert)

Added 2026-12-10 — approved by Ulia. Board "noddo · Profile", page "Salary page · one currency · for review"
(C01–C09, green "Done"), and PP14 on "Pay periods · for review" (updated: five pills). An addition to the built
Sidebar › Salary page (`design/screens/salary-page`) — everything not named here stays as built.

Frames: C01–C09, PP14.

## What it is for
A company that pays in several currencies sees everything — every amount and one total — in one currency when it
wants to. Off by default: each person in their own currency, totals per currency, as built.

## Where it lives
Sidebar › Salary, both tabs (Pay period, Salaries). The control sits at the **right end of the currency pills row**
(All · EUR · USD · MDL …) — it belongs with the currencies. A company with one currency has no Convert.

## Layout
1. **Convert** (C01) — ghost button 32 high (`.btn.gh`), Hugeicons `ArrowDataTransferHorizontalIcon` 16, "Convert",
   chevron 16; right-aligned with the table's right edge (page margin 48).
2. **Convert to** menu (C02) — the product menu (same as Group by): width 220, heading "Convert to", a line, then
   **Don’t convert** (ticked when nothing is converted) and the company's currencies only, "EUR · Euro" form, the
   company's default first, then by people. 4 under the button, right-aligned.
3. **Converted** (C03) — the button becomes the pill **"In: EUR"** with × (exactly the Group pill `.gpick`: 32 high,
   radius 999, accent-subtle, 1px accent-ring, 13/18 500, the label "In:" 400 secondary, chevron · line · ×).
   Left of it, 12 apart, the hint line 13/18 tertiary with the same icon 14: "Other currencies are converted to EUR
   at today’s rate". Every amount on the page is in EUR. Hover on a converted amount: the light tooltip (`.tipx`)
   "MDL 43,500 · 1 MDL = €0.051 today" (the original 500, the rest tertiary).
4. **Totals** — not converted: one line per currency (as built), **no overall total**. Converted: **one line**
   "Total in EUR" + "{n} people" — the same grey pinned total row.
5. **Amounts hidden** (C04) — as built; Convert stays where it is.
6. **Salaries tab** (C05, C06) — the same control in the same place; hourly people stay out of the total.
7. **Many currencies** (PP14, C07–C09) — the pills show **All, the five currencies with the most people, then
   "{n} more ⌄"** (was three — changed 10 Dec). "{n} more" opens a menu 260 (C09): a search field "Search
   currencies" in focus, then the rest, "RON · Romanian leu" with the count of people right (13/18 tertiary), most
   people first, max 320 high, scrolls with a bottom fade; picking one filters the page as a pill does. The
   **Convert to** list gets the same search field on top when the company has more than eight currencies (C07).
   Converted (C08): the pills stay; one total line "Total in EUR · 412 people"; no "Show all 30 currencies".

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | As built (SL11 / SL20); Convert shows at once. | — |
| Empty | As built (SL12); no Convert (no currencies). | — |
| No results | As built (SL09 / SL10); a converted view stays converted. | — |
| Error | As built (SL13). If today's rate cannot be had, the last known rate is used and the tooltip names its day: "1 MDL = €0.051 on 9 Dec". | — |
| No permission | As built (SL14). | — |
| Normal | C01, C03; Salaries C05, C06. | C01, C03, C05, C06 |
| Long content | Many currencies: PP14, C07–C09. | PP14, C07, C08, C09 |
| Amounts hidden | C04. | C04 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Convert | pills row, right | Opens "Convert to". | no |
| A currency | Convert to | Every amount and the total in it; the pill "In: {CUR}". | no |
| Don’t convert / × on the pill | menu / pill | Back to each person's own currency, totals per currency. | no |
| {n} more | pills row | The rest of the currencies with search (C09). | no |
| Hover a converted amount | table | The original and the rate. | no |
| Export | header | Gives what is on the screen (converted if converted). | no |

The choice is remembered per person, like Group.

## Words
Convert · Convert to · Don’t convert · {CUR} · {currency name} (EUR · Euro, USD · US dollar, MDL · Moldovan leu,
GBP · British pound, PLN · Polish zloty, RON · Romanian leu, CZK · Czech koruna, SEK · Swedish krona …) · In: ·
Other currencies are converted to {CUR} at today’s rate · {amount} · 1 {CUR} = {amount} today · Total in {CUR} ·
{n} people · {n} more · Search currencies · 1 {CUR} = {amount} on {date}.
Every string of the frames: `words.md`.

## Values
`measurements/salary-page-convert/*.md` — every element with its token.

## Changes to SPEC
None. The pill is the Group pill; the menu the product menu; the hint line `--type-hint`.

## New components
None. Reused: `Button` ghost, the Group pill, `ChoiceMenu` (with its search field), the pinned total row, the light tooltip.

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- **Waiting for the owners:** converting money overrides "money is never converted". Until they decide, this screen is not built.

---

## Open questions
None. Task T-2 in `1-reports/TASKS-reports.md` (the daily rate, shared with Reports).

---

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:**
- **Differs from the design:** what, and why.
- **Images of the real screen:**
