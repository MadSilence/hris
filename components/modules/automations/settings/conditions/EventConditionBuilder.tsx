"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/desact/input";
import type { EventCondition } from "@/models/automations";
import { CompactMultiPick, CompactPick } from "./chrome";
import { ConditionCard, PendingPick } from "@/components/audience/ConditionChrome";
import { blankLeaf, eventFromTree, fieldKind, opsFor, treeFromEvent, type EventLeaf, type EventOp } from "./eventConditionModel";
import { treeOfRows, type ConditionTree } from "./conditionTree";
import { ConditionTreeEditor } from "./ConditionTreeEditor";
import { MistNote } from "../parts/parts";
import type { SettingsTranslator } from "../parts/problems";

export type EventFieldDef = { name: string; type: string };

const EVENT_FIELDS = ["leaveType", "policy", "days", "startsInDays", "processType", "template", "daysToComplete"] as const;
type KnownEventField = (typeof EVENT_FIELDS)[number];
const isKnown = (n: string): n is KnownEventField => (EVENT_FIELDS as readonly string[]).includes(n);

/** An event field's name: the shared catalogue's, or the field's own key when a newer backend sends one we lack. */
export const useEventFieldLabel = () => {
  const tA = useTranslations("automations");
  return (name: string) => (isKnown(name) ? tA(`eventField.${name}`) : name);
};

const LIST_VALUES = ["PREBOARDING", "ONBOARDING", "OFFBOARDING"] as const;
type KnownListValue = (typeof LIST_VALUES)[number];

/** A value of a listed field ("ONBOARDING") in words. */
export const eventValueLabel = (t: SettingsTranslator, value: string): string =>
  (LIST_VALUES as readonly string[]).includes(value) ? t(`processType.${value as KnownListValue}`) : value;

/**
 * "Only when" of a time-off or process trigger: the look of `ConditionBuilder` over the event's own fields (the
 * catalogue's `events[].fields`) — And or Or, dashed groups one level deep — writing the backend's `EventCondition`
 * tree. A stored tree the builder cannot draw (deeper groups, a "not" over several) loads with its deepest groups as
 * their comparisons and a note; untouched, it is kept as stored.
 */
export const EventConditionBuilder: React.FC<{
  value: EventCondition | null | undefined;
  fields: EventFieldDef[];
  onChange: (value: EventCondition | null) => void;
  /** Start with one condition whose field list is open — "Add a condition" was just pressed. */
  autoOpen?: boolean;
  /** The last condition was removed — a caller that shows "Add a condition" in its place goes back to it. */
  onEmpty?: () => void;
}> = ({ value, fields, onChange, autoOpen = false, onEmpty }) => {
  const t = useTranslations("automationsSettings");
  const [seed] = React.useState(() => {
    const read = treeFromEvent(value);
    if (read.tree.items.length === 0 && autoOpen) return { ...read, tree: treeOfRows([blankLeaf()]) };
    return read;
  });
  const [tree, setTree] = React.useState<ConditionTree<EventLeaf>>(seed.tree);
  const [mixed, setMixed] = React.useState(!seed.exact);
  const emitted = React.useRef<string>(JSON.stringify(value ?? null));

  React.useEffect(() => {
    const incoming = JSON.stringify(value ?? null);
    if (incoming !== emitted.current) {
      emitted.current = incoming;
      const read = treeFromEvent(value);
      setTree(read.tree);
      setMixed(!read.exact);
    }
  }, [value]);

  const commit = (next: ConditionTree<EventLeaf>) => {
    setTree(next);
    const condition = eventFromTree(next);
    emitted.current = JSON.stringify(condition);
    onChange(condition);
  };
  const first = seed.tree.items[0];
  const firstBlank = first?.kind === "row" && !first.row.field ? first.row.id : null;

  return (
    <div className="flex flex-col gap-3">
      {mixed && <MistNote>{t("conditions.mixedNote")}</MistNote>}
      <ConditionTreeEditor<EventLeaf>
        tree={tree}
        setLocal={setTree}
        commit={commit}
        blank={blankLeaf}
        rowKey={(l) => l.id}
        picked={(l) => Boolean(l.field)}
        initialOpen={autoOpen ? firstBlank : null}
        onEmpty={onEmpty}
        renderRow={({ row, autoOpen: open, onChange: change, onRemove }) => (
          <LeafCard leaf={row} fields={fields} autoOpen={open} onChange={change} onRemove={onRemove} />
        )}
      />
    </div>
  );
};

const LeafCard: React.FC<{
  leaf: EventLeaf;
  fields: EventFieldDef[];
  autoOpen: boolean;
  onChange: (leaf: EventLeaf) => void;
  onRemove: () => void;
}> = ({ leaf, fields, autoOpen, onChange, onRemove }) => {
  const t = useTranslations("automationsSettings");
  const label = useEventFieldLabel();
  const def = fields.find((f) => f.name === leaf.field) ?? null;
  const kind = def ? fieldKind(def.type) : null;
  const [fieldOpen, setFieldOpen] = React.useState(autoOpen);
  const openField = () => setFieldOpen(true);
  if (!def) {
    // Before a field is picked, the operator and the value look like any select and open the field list.
    return (
      <ConditionCard
        removeLabel={t("conditions.remove")}
        onRemove={onRemove}
        first={
          <CompactPick
            options={fields.map((f) => ({ value: f.name, label: label(f.name) }))}
            value={leaf.field || null}
            onChange={(name) => {
              const type = fields.find((f) => f.name === name)?.type ?? "TEXT";
              onChange({ ...leaf, field: name, op: opsFor(type)[0], value: "" });
            }}
            placeholder={t("conditions.pickField")}
            emptyLabel={t("common.noFieldsMatch")}
            ariaLabel={t("conditions.field")}
            open={fieldOpen}
            onOpenChange={setFieldOpen}
          />
        }
        second={
          <>
            <div className="w-[108px] shrink-0">
              <PendingPick placeholder={t("conditions.is")} ariaLabel={t("conditions.operator")} onPress={openField} />
            </div>
            <div className="min-w-0 flex-1">
              <PendingPick placeholder={t("conditions.pickValue")} ariaLabel={t("conditions.value")} onPress={openField} />
            </div>
          </>
        }
      />
    );
  }
  return (
    <ConditionCard
      removeLabel={t("conditions.remove")}
      onRemove={onRemove}
      first={
        <CompactPick
          options={fields.map((f) => ({ value: f.name, label: label(f.name) }))}
          value={leaf.field || null}
          onChange={(name) => {
            const type = fields.find((f) => f.name === name)?.type ?? "TEXT";
            onChange({ ...leaf, field: name, op: opsFor(type)[0], value: "" });
          }}
          placeholder={t("conditions.pickField")}
          emptyLabel={t("common.noFieldsMatch")}
          ariaLabel={t("conditions.field")}
          open={fieldOpen}
          onOpenChange={setFieldOpen}
        />
      }
      second={
        <>
          <div className="w-[108px] shrink-0">
            <CompactPick
              options={def ? opsFor(def.type).map((op) => ({ value: op, label: t(`eventOperator.${op}`) })) : []}
              value={leaf.op}
              onChange={(op) => onChange({ ...leaf, op: op as EventOp, value: op === "in" || leaf.op === "in" ? "" : leaf.value })}
              placeholder={t("conditions.is")}
              emptyLabel={t("conditions.noValues")}
              ariaLabel={t("conditions.operator")}
            />
          </div>
          {kind?.kind === "list" ? (
            leaf.op === "in" ? (
              <CompactMultiPick
                options={kind.values.map((v) => ({ value: v, label: eventValueLabel(t, v) }))}
                values={leaf.value ? leaf.value.split(",").map((v) => v.trim()) : []}
                onChange={(values) => onChange({ ...leaf, value: values.join(",") })}
                placeholder={t("conditions.pickValue")}
                emptyLabel={t("conditions.noValues")}
                ariaLabel={t("conditions.value")}
              />
            ) : (
              <div className="min-w-0 flex-1">
                <CompactPick
                  options={kind.values.map((v) => ({ value: v, label: eventValueLabel(t, v) }))}
                  value={leaf.value || null}
                  onChange={(value) => onChange({ ...leaf, value })}
                  placeholder={t("conditions.pickValue")}
                  emptyLabel={t("conditions.noValues")}
                  ariaLabel={t("conditions.value")}
                />
              </div>
            )
          ) : (
            <Input
              className="h-7 min-w-0 flex-1 bg-card text-label"
              inputMode={kind?.kind === "number" ? "decimal" : undefined}
              value={leaf.value}
              aria-label={t("conditions.value")}
              onChange={(e) =>
                onChange({ ...leaf, value: kind?.kind === "number" ? e.target.value.replace(/[^0-9.,-]/g, "") : e.target.value })
              }
            />
          )}
        </>
      }
    />
  );
};
