---
slug: custom-attributes
title: Custom attributes
summary: Add your own fields to people's profiles, group them into sections, and decide their type, rules and sensitivity.
audience: [admin]
routes: ["/settings/people/attributes"]
keywords: [attributes, custom fields, profile fields, sections, person information, sensitive]
updated: 2026-12-10
---

Custom attributes are the fields your company adds to every person's profile — a T-shirt size, a work permit number, an emergency contact. You manage them in Settings under **Employee information**, on the [Person information](/settings/people/attributes) page.

The page has two tabs. **Custom fields** are yours to define. **System fields** are built in and read-only: their values come from their own parts of the product, such as departments or the job catalog.

## Sections

Fields are grouped into sections, and each section appears on the profile under its name. Select **Add section**, give it a name and, if you like, a description shown under it. Drag sections and fields to change their order. Sections marked **System** cannot be edited or deleted.

To start faster, **Add from library** offers ready-made sets of fields.

## Adding a field

In a section, select **Add attribute**, name it and pick its type: text, long text, number, date, checkbox, email, URL, phone, select, multi select, person, country, language, timezone, currency, address, money, or object (a repeating record with its own sub-fields, such as education history). The type cannot be changed later.

Depending on the type you can set:

- **Options** for a select or multi select, each with a colour. Renaming an option later keeps everyone's values and filters intact.
- Limits such as min and max, length, a pattern, or the earliest and latest date.
- **Hide the year**, for birthdays.
- **Unique value**, so no two people can have the same value.
- **Cannot be cleared**: once the field has a value it cannot be emptied again. It does not make the field required.

## Who sees a new field

A new field gets the same reach each role already has over people's fields. Tick **Sensitive** to change that: nobody gets access automatically, and people without access see a placeholder instead of the value. Either way, you can fine-tune it per role on the **Field access** tab — see [Roles, permissions, scopes and field access](/help/roles-and-permissions).

## Duplicating and deleting

**Duplicate** copies the field's definition and options to the end of the same section, never anyone's values. **Delete** shows how many values and people it affects first. Deleting cannot be undone: every value goes with the field, and an automation that filters on it stops rather than reaching the wrong people.

**Export attributes** downloads every section with its fields, types, rules and options.

Custom fields work everywhere a system field does: as columns and filters in the [People table](/help/people-table), in [Bulk edit](/help/bulk-edit) and in [Import](/help/import-people).
