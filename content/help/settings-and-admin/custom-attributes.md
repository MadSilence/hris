---
slug: custom-attributes
title: Profile fields
summary: Decide what a profile holds — add sections and fields, put them in order, and say what is required, sensitive or hidden.
audience: [admin]
routes: ["/settings/people/attributes"]
keywords: [attributes, custom fields, profile fields, sections, templates, hidden, required, sensitive]
updated: 2026-12-22
---

Everything a person's profile holds is laid out in **Settings › Profile fields**: the fields built into noddo and the ones your company adds. The [Profile fields](/settings/people/attributes) page shows the sections and fields in the same order as the profile.

Nothing changes until you press **Save**. All your changes are saved at once.

## Sections

Select **Add section**, type its name and press Enter, then add its first field. Click a section's name to rename it, pick its icon, make it sensitive or delete it. Sections that come with noddo cannot be deleted.

**Templates** has ready-made sections, such as Equipment or Visa and work permit, and single fields you can add to any section.

## Adding a field

Select **Add a field** in a section, type a name and press Enter; then type the next one. noddo picks the type from the name, and you can pick another before you save. The type cannot be changed after that.

Click a field to open it. Depending on its type you can set:

- **Options** for a select or multi select, with a color if you like. Renaming an option later keeps everyone's answers.
- **Decimals** and a **unit** for a number, and the **currency** an amount starts in.
- **Fields in the group**, for something people fill in more than once, such as children or certificates.
- **Required**: once the field has a value it cannot be emptied.
- Under **More settings**: **Sensitive**, **Unique**, **Hide the year**, how many options to pick, and a **hint** shown under the field.

Drag a field by its handle to move it, also into another section.

## Fields built into noddo

They are marked **System**. You can move them, make most of them required, and hide the ones your company does not use. A hidden field is not on profiles, forms or lists; its values are kept and come back when you show it again. Name, work email, start date, manager and status cannot be hidden.

## Who sees a new field

A new field gets the same reach each role already has over people's fields. Turn on **Sensitive** to change that: only roles with access to it see it. You can fine-tune it for each role — see [Roles and access](/help/roles-and-permissions).

## Deleting

noddo tells you how many people have the field filled in before it goes. Deleting happens when you save and cannot be undone: every answer goes with the field, and a flow that filters on it stops rather than reaching the wrong people.

Your fields work everywhere a built-in one does: as columns and filters in the [People table](/help/people-table), in [Bulk edit](/help/bulk-edit) and in [Import](/help/import-people).
