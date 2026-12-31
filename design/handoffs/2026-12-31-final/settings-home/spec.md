---
status: ready
screen: settings-home (fix)
owner: Ulia
updated: 2026-12-31
---

# Settings home: air above the lower headings, a visible What’s new line

**Approved 31 Dec by Ulia (Done).** Board "noddo · Settings" › Settings home, frame SH2-AirLineWine. Size 1710×1112. Changes the approved N01/N03 only where listed below.

## Lower groups (Calendar, Attendance, Salary · Documents, Company hub, Lifecycle)
- **Space above the heading.** The heading no longer sits right under the hairline above it. The cell padding changes from 16 top / 10 bottom to **28 top / 14 bottom**.
- **The groups on top.** The Company, Organization, Security and Data cells end 26 below their last link (was 30), so no empty band is left above the line.
- **Every width.** This holds at every width, the narrow layout included. Ulia's screenshot shows it at a narrow width, where the headings touch the line.

## What’s new, opened
- **The line through the dots.** It takes the dots' colour, `--accent-ring`, and fades out to transparent over its last 20%: `linear-gradient(to right, var(--accent-ring) 0, var(--accent-ring) 80%, transparent 100%)`. Before, it was `--border-field`, which can hardly be seen on `--accent-subtle`.
- **Dates (build fix).** The date of each item ("Wed, 16 Dec", 12/16, `--text-tertiary`) sits under its dot, as on N03. The build leaves the dates out: add them back.

## Changes to SPEC
The fading line is a gradient. Ulia approved it as drawn, an exception to "no gradients", for this one line.
