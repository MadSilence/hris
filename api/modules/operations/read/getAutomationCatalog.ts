import { hrisApiAutomationsService } from "@/api/modules/automations/services";
import type { CatalogOption } from "@/models/automations";
import type { Operation } from "../operation";

// A system field has no label of its own here — the screen words it — so its key is its name.
const options = (list: CatalogOption[]) => list.map((o) => ({ id: o.value, name: o.label ?? o.value }));

/**
 * What an automation may be built from, as Java answers it for this author. Whole, not cut: a model drafting a rule
 * from part of the catalogue invents the rest.
 */
export const getAutomationCatalog: Operation = {
  name: "get_automation_catalog",
  description:
    "Lists what you may build an automation from: its triggers, the date fields, date attributes and changeable fields a trigger can watch, the events, the actions, what an action can assign, the recipients, roles, process templates and review forms.",
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  handler: async () => {
    const c = await hrisApiAutomationsService.catalog();
    return {
      triggers: c.triggers,
      dateFields: options(c.dateFields),
      dateAttributes: options(c.dateAttributes),
      changeableFields: options(c.changeableFields),
      events: c.events.map((e) => ({
        id: e.value,
        family: e.family,
        fields: e.fields.map((f) => f.name),
        recipientKinds: e.recipientKinds,
      })),
      actions: c.actions,
      assignableTypes: c.assignableTypes,
      recipientKinds: c.recipientKinds,
      roles: c.roles.map((r) => ({ id: r.id, name: r.name })),
      calendarRelations: c.relations,
      processTemplates: options(c.processTemplates),
      reviewForms: options(c.reviewForms),
      placeholders: c.placeholders,
      companyTimeZone: c.companyTimeZone ?? null,
    };
  },
};
