---
status: built
screen: password-12-characters
owner: Ulia
updated: 2026-12-30
---

# Password: at least 12 characters

> Frames, words and measurements: `design/handoffs/2026-12-30-answers/2-screens/`. Paths below are from there.

## What it is for
One password rule everywhere: at least 12 characters. No capital, number or symbol rules.

## Where it lives
Invitation, a new password after a reset, registration, and the windows *Change password* and *Set a password* in My preferences.

## Frames
| Screen | File |
|---|---|
| Invitation: desktop, phone, states, both buttons | `RG1-Desktop`, `RG1-Phone`, `RG1-States`, `RG1-Both` |
| New password after a reset: desktop, phone, states | `RF3-Desktop`, `RF3-Phone`, `RF3-States` |
| The same for a locked account: desktop, states | `RF6-Desktop`, `RF6-States` |
| My preferences: Change password, Set a password | `V15-ChangePassword`, `V18-SetPassword` |
| The same with something wrong | `G09-ChangePasswordErrors`, `G10-SetPasswordShort` |

Only the password's hint, error and rule line change; the screens around them are the approved ones.

## Rules
- **Login pages:** the hint under the field. Too short: the same words in red as the field's error.
- **My preferences:** one live line under the new password, a red cross until it is met, a green tick when met. Its words stay in the text color; only the mark is colored.

## States
Empty, saving and failed are those of the approved screens.

## Actions
Nothing new.

## Words
- Use at least 12 characters
- At least 12 characters

## Changes to SPEC
None.

## Open questions
None.

---

## Built
- **Where to see it:** an invitation; *Forgot password* and the link from the email; registration; *My preferences* › Ways to log in › *Change password*, *Set a password*.
- **Differs from the design:**
  - *Set a password* has no read-only Email field above the password.
  - The server also refuses a common or breached password, a run or a repeat, and one built from the person's email or the company's name; the refusal is shown at the field, or under the form in My preferences. A password over 72 bytes is refused too.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
