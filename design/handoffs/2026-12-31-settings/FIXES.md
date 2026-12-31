# FIXES — Settings package, 31 Dec 2026

Everything here is approved by Ulia (green Done on board "noddo · Settings"). Checked against design/rules, styles/noddo/SPEC.md and the CHANGELOG as of 31 Dec.

## § 0 Fix first (broken now)
- **HUB-2. Manage hub › Settings lost "Who can post".** The approved tab starts with "Who can post" (people and roles who can post and edit pages; no line above the first row). The built page has no such block. Build it as in `13-company-hub-manage-hub` HL1. The Settings home item for it reads "Who can post" (not "Reminders and celebrations").

## § 1 Product-wide rules
- **WX-1. Windows close with × only, no Cancel.** Every centred window (New / Edit, confirm windows like Delete) has the × top-right and only its main action bottom-right (a destructive action like "Delete folder" bottom-left where drawn). × / Esc / a click outside closes at once, no "Save your changes?" on top. Older approved frames that still show Cancel are built by this rule, not by the picture.
- **TA-1. "Try again" on every "couldn't load" state is the primary (accent) button**, same size as now (`ErrorState` and every Settings page; skip if already done). Not the AI draft window's "We couldn't draft it".
- **BL-1. Back link of a hub page opened from Settings reads "Settings"**; opened inside Company hub, "Company hub" (Manage hub › Settings from "Who can post"; Manage hub › Pages with "Only must read" ticked from "Must-read pages").
- **MW-1. Wide screens:** full-width product pages (Manage hub) stop growing at a set maximum and stay left-aligned; content never stretches past it. Widgets never stretch.
- **ST-1. Settings pages:** every rule listed in each spec's "Rules for every Settings page".

## § 2 Remove
- **NT-1. Settings › Notifications:** remove the "Coming soon" page and its menu entry. No Notifications item on the Settings home.

## § 3 New work (data / behaviour the product doesn't have yet)
- **LS-1. Login and SSO — ways to log in:** each way (Password, the connected provider) has its own switch on the Login tab. If today it is only the "Who logs in with …" setting, add separate on/off per way (at least one way stays on).
- **LS-2. Two-step login:** when "Required for" is Nobody, don't show "On the same device, ask for the code again" (owners aren't asked either); hint "Each person decides whether to use it".
- **LS-3. Staying logged in:** change only the choices of the existing idle timeout to 1 day / 3 days / 1 week (default) / 2 weeks / 30 days. The 30-day cap stays ("Everyone logs in again after 30 days anyway").
- **LS-4. Single sign-on start:** provider cards Google Workspace / Microsoft 365 / Another provider; Google and Microsoft connect through their own window; Another provider reads the provider address and shows what to copy (folder 5).
- **OV-1. Overtime page** (new): company overtime rule (folder 9). One person's rule stays in their profile under Payroll. Given back as time off to a policy counted in days: a day = the person's own working day length (personal schedule, else the company's working day), not a fixed 8 hours.
- **PP-1. Pay periods:** Every week / Every 2 weeks / Twice a month / Every month; days 29–31 with the last-day rule; two days for twice a month; week day + first period (folder 10). Today only monthly, day 1–28.
- **DF-1. Document folders** (new function, folder 12): company folders in every person's Documents (new and existing people); a folder's category routes new files with it into the folder; deleting removes it from everyone, files stay out of a folder. Starter set: Contracts, Personal documents, Payslips, Sick notes.
- **DC-1. Document categories starter set:** Contract, ID, Payslip, Sick note, Other. Offered only while the company has no categories at all. The system category name on the frames is a placeholder — use the real one.
- **IM-1. Import with noddo AI** reading any file (people, policies, balances, past leaves, structure) — folder 6, as in MOVE-TO-NODDO.
- **SU-1. Subscription** trial / go live states and the new words in folder 2.

## § 4 Screens in this package
| Folder | Page | Frames |
|---|---|---|
| 1-settings-home | Settings home (item list as of 31 Dec) | 6 |
| 2-settings-subscription | Subscription | 13 |
| 3-settings-data-and-privacy | Data and privacy | 9 |
| 4-settings-logs | Logs | 11 |
| 5-settings-login-and-sso | Login and SSO | 16 |
| 6-settings-import | Import | 20 |
| 7-settings-export | Export | 10 |
| 8-settings-working-hours | Working hours | 7 |
| 9-settings-overtime | Overtime (new) | 8 |
| 10-settings-pay-periods | Pay periods | 9 |
| 11-settings-document-categories | Document categories | 18 |
| 12-settings-document-folders | Document folders (new) | 13 |
| 13-company-hub-manage-hub | Manage hub (refreshed) | 20 |

## Not in this package
API and Integrations (both stay "Coming soon"); Time off and Public holidays (sent 22 Dec from their boards).
