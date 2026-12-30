# Document templates

| Folder in `screens/` | Frames | What |
|---|---|---|
| document-templates-list | 1–3, 45–48, 52 | the list in Settings, no templates yet, Add template, archive |
| document-templates-editor | 4–22, 49–51, 53, 58–62 | writing, fields, signatures, settings, preview, publishing, versions |
| document-templates-import | 23–29 | a Google Docs link or .docx files |
| document-templates-ai | 54–57 | a draft from noddo AI, in the editor and from Chat |
| document-for-one-person | 30–36 | Make from a template in a person's Documents |
| document-for-many-people | 37–44 | Send for signature in Documents, to a team or everyone |
| document-signing-details | S1–S4, P1–P3 | what a signer fills in before signing |

Build in this order: list, editor, one person, many people, signer's details, import, AI.

- `TASKS.md`: what the backend needs, T-1 … T-17, and what differs from the brief.
- `screens/<name>/`: `spec.md`, `words.md`, `export/` (HTML with its fonts), `images/` (1×).
- `renders-2x/`, `measurements/`, `components/` (crops with their values), `icons/ICONS.md`, `tokens.css`, `tokens.json`.
