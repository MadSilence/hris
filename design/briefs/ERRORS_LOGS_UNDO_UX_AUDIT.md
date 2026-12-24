# UX audit — errors, Undo, Logs

For Ulia and her Claude. These three have almost no screens of their own: errors and Undo are met inside every other
screen, and Logs is one page in Settings. So the audit follows situations, not pages.

**What we need back:** one file, `ERRORS_LOGS_UNDO_UX_AUDIT_RESULT.md`, beside this one. For every finding: the screen,
the role, the steps to repeat it, what is wrong for the person, and a severity (*blocker*, *fix now*, *after the MVP*).
A question about what the product should do goes to `design/QUESTIONS.md`.

**How to look:** Nielsen's ten heuristics; a live walk as a real user; accessibility to WCAG 2.1 AA (contrast, focus,
keyboard, labels); and for each journey, whether the person reaches the goal and where they stop.

**The rules these screens follow:** `design/rules/ACTIONS_AND_MENUS.md` § 8 (Undo) and `styles/noddo/SPEC.md` § 13.7
(toasts).

## Before you start

- The second machine, updated and with its database recreated. Petr says when it is ready.
- The demo company, with three people: a **System Owner**, a **Manager** who has somebody reporting to them, and that
  **employee**. Sign in as the System Owner; for the other two use *Log in as* on their profile. While you act as somebody,
  the Logs page names both of you, so do part C as the System Owner.
- Two browser windows for A3 and B1. A phone, or the browser's phone size, for the last pass.
- For A4 Petr has to stop the server for a few minutes. Agree on the time.

## A. When something goes wrong

| # | Do this | As | What should happen | Look at |
|---|---|---|---|---|
| A1 | Ask for more days than the balance has | employee | The form stays open, says what is wrong at the dates, keeps what was typed | Is it clear what to do next? |
| A2 | Open an address with a typo, then a colleague's page you may not see | employee | Two different answers, both with the menu still there | Does each say where to go? Do they look like one family? |
| A3 | Open the same hub page's settings in two windows, change both, save both | System Owner | The second window is told somebody else changed it, and your change is not lost silently | Would a person who never heard of "versions" understand? |
| A4 | With the server stopped: open Home and People, save an open form, open a public report link | any | Each says it could not load and to try again. Nothing blames the person, nothing typed disappears. After the start, *Try again* works | Tone. How many different designs of "could not load" do you meet? |
| A5 | Upload a file that is too large | employee | The limit is named | Is it said next to the file? |
| A6 | Leave required fields empty in a long form and save | System Owner | Each field says what it needs | Does the page take you to the first one? |

## B. Undo

One card at the bottom left: what happened, and *Undo*, for five seconds. Nobody is told anything until it goes.

| # | Do this | As | What should happen | Look at |
|---|---|---|---|---|
| B1 | Approve a leave on Home, press *Undo*; approve again and wait. Keep the employee's inbox open in the other window | Manager | After Undo the request is back and the employee heard nothing. After the wait they get one notice | Is it clear that waiting means it is sent? |
| B2 | The same approval from the inbox, and from the calendar | Manager | The same card in all three places | Is it the same act everywhere? |
| B3 | Publish a news post, *Undo*; publish and wait; unpublish, *Undo* | System Owner | After Undo the post is as it was, and no reader was told | What does the post's row say in these five seconds? |
| B4 | Turn a flow on, off, archive it; *Undo* each time | System Owner | The flow is as before, with its waiting runs | Does the status change feel right while the card is up? |
| B5 | Ask a person for a document, *Undo*. Take somebody off a shared report, *Undo* | System Owner | Nobody was asked; the person is back in the list | — |
| B6 | Do two or three of these quickly, one after another | System Owner | Several cards, each with its own *Undo* | Can you tell which *Undo* belongs to which act? |
| B7 | Approve, then reach *Undo* with Tab only | Manager | The card waits while *Undo* has the focus | How many presses does it take? Is the focus ring visible? |
| B8 | Approve something that somebody else has just declined | Manager | A notice in the inbox says it was not applied | Are the words enough to know what to do? |

**Decided already, so not a finding:** five seconds; no close button and no progress bar; the card does not wait for the
mouse; *Decline*, *Delete* and *Archive* of a record ask first and have no Undo.

## C. Logs (Settings › Admin › Logs)

| # | Do this | As | What should happen | Look at |
|---|---|---|---|---|
| C1 | Find what you did in A and B | System Owner | One line per act: who, what, about whom, when | Can each line be read without opening it? |
| C2 | Answer three questions: who changed this person's phone number; what did this administrator do yesterday; who exported people last week | System Owner | The filters lead there | How long does each take? Where do you stop? |
| C3 | *Log in as* the employee, change their phone number, stop, find the line | System Owner | It names both people | Is it clear who really did it? |
| C4 | Change a custom field and a salary, then open their lines | System Owner | The old and the new values are readable | Long values, empty values |
| C5 | Export with a filter on | System Owner | The file has the same lines as the screen | — |
| C6 | Set filters that find nothing | System Owner | Says so, with a way back | — |
| C7 | Find the lines about a person who was erased | System Owner | The line is there; their values are replaced with neutral words | Do the words explain themselves, or look like a fault? |
| C8 | Open the same address | Manager | Refused, with the menu still there | — |

**Decided already, so not a finding:** the page is read-only and shows no total; only the System Owner sees it at first;
a salary change shows its amounts here, and only opening a salary leaves no line.

## What we noticed ourselves

We walked all of this once on the demo company; it works. These looked wrong to us, and we left them for your eye.
Judge them, and add what we missed.

- **A post says *Published* during the five seconds after *Unpublish*.** The row and the card disagree (B3).
- **Two quick acts of one kind give two identical cards.** Two document requests: which *Undo* is whose? (B6)
- **"Office not found" three times on one page:** in the breadcrumb, the title and the text. The same for the other
  settings records.
- **"Reload and try again" on a hub page that has already reloaded itself** after somebody else's save (A3).
- **Logs filters on a narrow window** stack into five rows and push the list down (C2).
- **An erased value is crossed out and followed by the same words:** ~~Removed with the person's data~~ → Removed with the
  person's data. It reads like a fault (C7).
- **After an outage** Home comes back on *Try again*, but the company's and the person's names in the menu stay empty
  until the page is reloaded or some time passes (A4).

## Last pass, over everything

- **Keyboard only:** can you reach and leave every message and card?
- **Screen reader:** is a refusal, and the Undo card, read out when it appears?
- **A phone's width:** do the card, the refusal and a Logs line still fit?
- **One voice:** put all the messages you met side by side. Which one sounds like a different product?
- **Drawn or not:** which of these states has no frame of yours? List them, so we know what you want to draw.
