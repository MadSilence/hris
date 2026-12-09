# Answers to the code side's questions Q-75 – Q-80 (design, 8 Dec 2026)

Everything here is decided by Ulia (product). Pictures, exports, specs, words and measurements are in `screens/<feature>/` and `measurements/<feature>/`. Frame codes below (H1, K1, A9, N1, P1, G1, Trial 1–11) are the file names in `screens/`. Delete Q-75 – Q-80 from `QUESTIONS.md` once taken in, and write each answer where it lives.

### DQ-25 (Q-78) — DECIDED by Ulia, 8 Dec
- Answer: b — two separate columns.
- **Job title**: a default column of People, shown from the start.
- **Job level**: its own column, hidden by default, added through Columns. Secondary; the two are not tied to each other.
- Note: no new drawing needed. The salary chart's "Paid in EUR until 31 Jul 2026" is taken as settled.

### Q-75 — DECIDED by Ulia, 8 Dec (frames H1, H2, H4)
- **(a) Across a period boundary: ONE balance row, not two.** As Q15 of 19 Nov (H4): left "−3 working days" with the small line "1 of them comes from 2027"; right the big number "23" with "days left in 2026". Only when the policy splits by year. The two stacked rows that were built go (Ulia: hard to read — "people only want to see the balance they end up with").
- **(b)** The words are Q15's. **(c)** No figure for the next period, no carry-over note.
- **(d) Half days: never "morning / afternoon" — "first half / second half"** (people have custom working days).
  - One day picked: label "Part of the day", segmented "Full day · First half · Second half" (H1).
  - A range: "First day": "Full day · Second half"; "Last day": "Full day · First half" (H2). Place as built: under the month.
  - Dates in words: "10 Dec, first half"; "9 Dec second half – 11 Dec first half" — everywhere a request is written (card, All requests, the request in full, Cancel, Decline, balance history, notifications).
  - The compact variant (two dropdowns in one line) was rejected.
- **The picking month — a NEW product-wide rule:** `RULE-DATE-PICKING.md` (in this folder). The range is one accent-subtle capsule holding the filled end circles; a half end keeps the accent ring with its half filled; today is an accent-muted circle without a ring; weekends keep their grey tile. Every date picker in the product follows it.

### DQ-23 (Q-76) — DECIDED by Ulia, 8 Dec (frames K1, K2, K3)
- **K1, K2, K3 — Answer: c.** No colour moves: not the presets, not the fixed colours. Terracotta, Brick, Denim, Forest, Teal stay as they are. Reason (Ulia): companies pick by their logo and most will set their own HEX anyway, so moving presets solves nothing; there are not enough distinct colours for every meaning. Write the rule into SPEC § 2 / § 4.7: a status, a tag and a chart series are always told apart by icon + word (or a label), never by colour alone.
- **K3, the chart (Ulia agreed):** a fall on a chart is always labelled — an arrow and the value — and **"down" is never drawn in the company colour** (today in a Terracotta company series 1 and "down" are the same #C25423). When the accent is close to `--chart-negative`, "down" takes another colour; the label carries the meaning either way.
- **K4 — accept as built.** Dates follow the company's country (European order, the US form for the US). SPEC § 1 and § 16 to say the same in the next package.
- **K5 — accept as built.** Stroke 1.75 at every size. The icon count in the package to be made one number.
- **K6:**
  - A leaver: **the Bronze process pill** ("Last day Mon, 30 Nov"), not Pending — as built.
  - **Two chips, as built:** the process beside the name, the account status pill (Active / Inactive …) on the right, **always shown**.
  - **Draft — as built:** an account not invited yet is Draft, and **every admin sees it**. SPEC's "only the author sees it" is to be corrected in the next package.

### DQ-24 (Q-77) — DECIDED by Ulia, 8 Dec (frames A9, A1)
- **A11y1 — Answer: b (an exception in SPEC), with a darker step.**
  - At rest, field and checkbox borders take **#B4B4BA** (`--gray-350`, today's `--border-strong` / hover border; 2.06:1 on white). Still under 3:1 — SPEC lists the field border as a deliberate exception.
  - **Hover = a fill, not a darker line:** the field turns `--surface-subtle` (#F7F7F8) inside, the border stays #B4B4BA.
  - **Typing / focus** unchanged: the accent border + the 3 px `--accent-muted` halo.
  - Fields stay flat (no shadow). The darker #8E8E95 (A3), a grey panel under forms (A5/A6), filled fields (A7) and the softer variants (A2) were all tried and rejected.
- **A11y2 — the rule for SPEC:** a picked item is **always the ring + the 6 % fill, in every company colour** — never the ring alone. As built.
- **A11y3 — Answer: add to the exception.** On Sun the **navigation counter and the checkbox tick stay white**, like the buttons; SPEC's Sun exception (white semibold at 3:1) is widened to name them.

### Q-80 — DECIDED by Ulia, 8 Dec (frame N1)
- **Answer: C — this year.** A day label carries the weekday for every date in the current year ("Thu, 12 Nov"); a date in another year has no weekday and carries its year ("14 Dec 2025"). Replaces the built 21-day window (`WEEKDAY_DAYS = 21` in `NotesTab.tsx`).
- The same rule for every list with day labels (inbox, requests, history), so the product has one rule.

### DQ-26 (Q-79) — DECIDED by Ulia, 8 Dec
- **Pronouns — DECIDED (P1):**
  - In the profile header the pronouns follow the name **right after it, 8 px apart, on the name's baseline**: 16/24 400 `--text-tertiary` ("Kate Wilson she/her").
  - The Pronouns field is a select with **she/her · he/him · they/them**, a divider, **Write your own**; optional.
  - The Personal info tab itself (layout, sections) is **not** part of this answer — Ulia designs it separately; the fields' place there comes with that round.
- **Where each name shows — DECIDED (P2):**
  - **Preferred name:** People list, pickers, mentions, Home, the calendar, Who's out, notifications, emails.
  - **Preferred name + pronouns:** the profile header; notifications follow the pronouns ("She’ll / He’ll / They’ll" when not set).
  - **No tooltip on names.** A name gets the light tooltip only when it is cut with "…" (the product-wide TruncatedText rule) — and then it shows the whole preferred name, nothing more: no pronouns, no legal name.
  - **Legal name:** documents and signing, salary and pay periods — and in Personal info, for those who may see it.
  - **Exports:** first name, preferred name and pronouns as separate columns.
  - Set in Personal info and in Finish your profile (both optional). An admin can change the legal name; the preferred name and pronouns are the person's own.
- **Small groups — DECIDED by Ulia (G1). This replaces the rule as written in Q-79:**
  - Hide a figure for a group under five **only in two cases**:
    1. **anonymous answers** — surveys, engagement, eNPS;
    2. **a reader who may not see the individual people's data** — e.g. a manager seeing average salary or sick days by team without access to each person's.
  - **Everywhere else the figure shows as it is:** headcount (who is in a team is no secret — People and the org chart show it), anything an admin who sees each person reads, leave, tasks, processes. Hiding there only produces dashes with no protection.
  - **When hidden:** an em dash (SPEC § 5 empty value); in a table and a chart the light tooltip "Fewer than 5 people / We hide figures for small groups so no one can be identified."; on a Home widget the reason as the hint line under the dash ("Fewer than 5 people answered") — no hover on a phone. **The count stays visible**, only the averages / answers go. A chart keeps the group's place on the axis with a dashed stub.
- **Trial — Subscription, asking for more, after (frames Trial01 – Trial11; full spec in `screens/trial-and-subscription/spec.md`):**
  - **The idea (Ulia, 8 Dec):** human contact without pestering. Every trial has **its own person at noddo** (at first it is Ulia herself). Asking for more time leads to that person — a friendly offer to talk, or a short note — never a form with amounts. The amount is noddo's decision. **Wording (Ulia):** the person's **name is used where it's the first human touch** (the asking window, the call, the note, "Ana has your note") — **never "she" / "her"**. Elsewhere "we" ("We’ll add the days right after"). The extension itself (Trial 10) carries no name.
  - **The banner and the ask show only in the last 5 days** (5, not 3, so a weekend and a reply fit before the end). Neutral Mist banner on top of every page: "Your trial ends in 5 days, on Thu, 17 Dec." + the link "Ask for more time". Before that: no banner, no ask.
  - **Settings › Subscription — one layout for every state** (max width 960):
    - Back link "Settings"; title "Subscription" with the **Info status pill "Free trial" (hourglass icon)** right of it. No subtitle.
    - **A top block** (radius 20, padding 28): a white tile (96, radius 16, shadow-1) on the left, then the title 22/30 600 and one line 15/22 secondary, actions on the right. Its colour tells the state: **grey `--surface-subtle`** when nothing needs doing; **`--accent-subtle`** when it's time to act or a call is booked; **`--status-approved-bg`** when days were added.
    - Below, two cards side by side (1.4 : 1, gap 24): **the trial card** ("Free trial", "Started … · ends …", meters Days and Assistant credits, 8 high) and **the person card** (avatar 56, name, "Your person at noddo", "Questions, setup, a quick tour — write or book a call anytime.", and **always two links: "Write a message" (mail icon) and "Book a call" (calendar icon)** — in every state; it's our conversion to paying). Only on Trial 6, where the call is already booked, the card says "Questions before the call? Write anytime." with "Write a message".
    - Below, 56 down: **"Things to try"** — three cards: **Ask noddo** (highlighted in `--accent-subtle`: "Ask a question or hand it a job. It answers from your data, or keeps an eye on things for you.", example chip "“Who’s off next week?”", link "Ask noddo →"), **Book a day off** ("See a request go from asking to approved in a few clicks.", "Try it →"), **Make People your own** ("Pick columns, group by team, filter — and save it as your view.", "Open People →"). The same three for everyone.
  - **Trial 1 — before the last 5 days:** grey top block: tile "11 / days left", "Your trial runs until Thu, 17 Dec", "Everything is open to try."; no actions. Person card with both links.
  - **Trial 2 — last 5 days:** banner on top; accent top block: tile "5 / days left", "Your trial ends on Thu, 17 Dec", "Need longer to try it? We can give you more days.", primary "Ask for more time".
  - **The window — one window, two paths:**
    - Header in the asking views: the person's avatar 40, "Want more time?" (22/30), one line under it.
    - **Trial 3 — pick a time:** 800 wide. Line: "Happy to give you more. Grab 20 minutes with Ana — your questions answered, a few good tips, and the extra days right after." — the call is an offer, **never a condition**. Body: **NeetoCal's inline embed**: the month on the left, the picked day's times on the right, earliest on top, a picked time splits into the time + "Next"; the time zone under the month. Footer: ghost "Just ask for more days" (pencil) left, "Booking by NeetoCal" hint grey right.
    - **Trial 4 — call details:** NeetoCal's details step in the same window. Left: "Back", "20 minutes with Ana Morales", date and time, time zone, "Google Meet — the link comes in the invite". Right: **Name, Email, Company filled from the noddo account and read-only** (lock icon, `--surface-subtle`), "From your noddo account.", "Anything you’d like to go through? Optional", "Confirm booking".
    - **Trial 5 — call booked:** 520 wide: avatar with a green tick, "You’re booked with Ana" / "We’ll add the days right after the call."; a `--surface-subtle` block: "Mon, 14 Dec, 14:30 – 14:50 · Vilnius time", "Google Meet", "The invite is on its way to {email}"; footer "To move it, use the link in the invite." + "Done".
    - **Trial 7 — the note:** "Tell Ana what you need and we’ll sort it out."; the message field already filled and editable — "Hi Ana, could we have a bit more time? We still want to try " with the caret at its end; "Add to it or write your own."; footer ghost "Book a call instead" (calendar) left, "Send" right. 520 wide.
    - **Trial 8 — note sent:** "Sent to Ana" / "You’ll get a reply at {email}."; the sent note in a `--surface-subtle` block; "Done".
    - **No reply-time promise** anywhere.
  - **Trial 6 — Subscription after booking:** banner "Your trial ends in 5 days, on Thu, 17 Dec. Your call is on Mon, 14 Dec at 14:30." (no link). Accent top block: a date tile "DEC / 14 / Mon · 14:30", eyebrow "Call booked", "Your call is on Mon, 14 Dec at 14:30", "20 minutes on Google Meet. We’ll add the days right after."; actions: secondary "Add to calendar" + text link "Reschedule" (NeetoCal's reschedule link). **No "Join the call".** Person card: "Questions before the call? Write anytime." + "Write a message".
    - **Who sees the call:** only admins who have access to billing / Subscription. Everyone else sees nothing about the call or the trial ask.
  - **Trial 9 — Subscription after the note:** banner "… Ana has your note — you’ll get a reply by email."; accent top block: the avatar with a mail badge, eyebrow "Note sent · Tue, 8 Dec", "Ana has your note", "You’ll get a reply at {email}.", the note quoted in a white block; action secondary "Book a call instead". Person card with both links.
  - **Trial 10 — days added:** no banner. Green top block: tile "+14 / days" in `--status-approved-text`, eyebrow "Trial extended · Mon, 14 Dec", **"14 more days and 500 credits"**, "Your trial now ends on Thu, 31 Dec. Enjoy the extra time!", secondary "Got it". Trial card: "ends **Thu, 31 Dec**", meters out of the new totals ("11 of 28 used", "320 of 1,000 used"), the added part of each bar in a light green, chips "+14 days" / "+500" next to the labels. Person card with both links. **No toast** (Ulia) — the green block is the news; plus an Inbox notification and an email. **No name in the extension words.**
  - **Trial 11 — after "Got it":** the calm Trial 1 page again with the new numbers: "17 / days left", "Your trial runs until Thu, 31 Dec". The green block shows until "Got it" is pressed (per admin).
  - **Not extended:** nothing changes on screen; the reply comes by email; the banner keeps counting down. The trial-ended screen is a separate round.
  - No "you can ask once" in the words.
  - **For the code side:**
    - A named noddo person per trial (who, and how assigned) — at first Ulia.
    - **The call embeds NeetoCal inline** (neetoCal.embed type "inline" into the window's body).
    - **Prefill name, email and company from the noddo account** — field codes as URL params or the embed's `extraParams`, or better a server-side **prefill token** (POST `/api/external/v1/prefill_tokens` with the API key, then the `pft_…` token in the link, so no personal data sits in the URL). Mark those questions **Read-only** in NeetoCal. Add a "Company" question with its own field code.
    - After NeetoCal reports the booking, show Trial 5 in our window; if the embed gives no such signal, NeetoCal's own confirmation shows inside the embed and our state comes from its webhook.
    - Match NeetoCal's colours to the company accent where its settings allow.
    - The note reaches the person by email and the reply goes back by email; she grants days / credits from an internal tool, which triggers Trial 10.
    - **Decided (Ulia):** NeetoCal's meeting date range = the next **5 business days**. If the booked call falls after the trial's end, **the trial stays open until the day of the call** (no-show → it ends the day after).
- **Preboarding page — LATER.** Ulia designs preboarding separately; nothing to build from Q-79 for it now.

### Also in this package
- `2-documents-move-new-folder/` — drag a file into a folder; a new folder while uploading.
