# Fixes and tasks without a screen of their own

Decided by Ulia, 30 Dec 2026.

## Rename: All employees
- **AE-1.** The role everybody has is called **All employees**, in new companies and in the ones that already exist (`RoleServices`, `.name("Default User")`). It still can't be renamed, archived, deleted or taken from a person. The tag "Default" beside it stays.
- **AE-2.** `roles.json` `defaultOnly`: "All employees".
- **AE-3.** `errors.json` R00010: "System owner, Admin, All employees, Manager and Team lead can’t be renamed."
- **AE-4.** Wherever a text says "the default role" or "default roles" to a person (`settings.json` lastRole, lastRoleArchive, neverGiven; `assistant.json` roleNotByHand; `errors.json` R00004), name the role: All employees.
- **AE-5.** A new field a company adds: the person sees their own value and can't change it until somebody gives that right. See `3-field-requests-and-approval/spec.md`, part C.
Seen on: `3-field-requests-and-approval` 8, 16, 17, 28.

## One login button
- **OB-1.** Company login, invitation, the preview in Appearance and the offer after a reset show Google or Microsoft, not both. My preferences is already drawn with one. All rules: `2-one-login-button/spec.md`.

## Undo
- **UN-1.** Archive happens at once with Undo, no window, wherever nobody has to be moved. Frame: `5-friendly-details` 10.
- **UN-2.** Delete always asks. Frame: `5-friendly-details` 11.

## Task: noddo in ChatGPT, later in Claude
See `NODDO-IN-CHATGPT-AND-CLAUDE.md`.
