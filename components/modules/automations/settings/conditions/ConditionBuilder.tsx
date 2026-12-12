"use client";

import { cn } from "@/lib/cn";
import * as React from "react";
import { useTranslations } from "next-intl";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";
import { buildAudienceFields, type AudienceField, type AudienceOperator } from "@/components/audience/fieldCatalog";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields";
import type { FieldDTO } from "@/models/user/fields";
import type { ConditionBuilderProps } from "../../contracts";
import { CompactPick, type PickOption } from "./chrome";
import { ConditionCard, PendingPick } from "@/components/audience/ConditionChrome";
import { ConditionValue } from "./ConditionValue";
import { ConditionSummaryList } from "./ConditionSummary";
import { MatchCount } from "./MatchCount";
import { blankRow, sameFilters, segmentFromTree, treeFromSegment, type ConditionRow } from "./segmentRows";
import { treeOfRows, type ConditionTree } from "./conditionTree";
import { ConditionTreeEditor } from "./ConditionTreeEditor";
import { MistNote } from "../parts/parts";

/** The fields a condition can be about, as the People table offers them, with the caller's access applied. */
export const useConditionFields = () => {
  const fields = useUserFields();
  const { access } = useAccess();
  const catalog = React.useMemo(
    () => buildAudienceFields(fields.data, (resource) => canAccess({ access, resource, action: "VIEW" })),
    [fields.data, access],
  );
  return { catalog, dtos: fields.data ?? [], isLoading: fields.isLoading, isError: fields.isError, refetch: fields.refetch };
};

/** The groups the design names: Job (the organisation's references), Person (the system's own), the company's. */
export const useFieldOptions = (catalog: AudienceField[]): PickOption[] => {
  const t = useTranslations("automationsSettings");
  const groupLabel = (g: AudienceField["group"]) =>
    g === "Org" ? t("conditions.groups.job") : g === "System" ? t("conditions.groups.person") : t("conditions.groups.company");
  const order: AudienceField["group"][] = ["Org", "System", "Custom"];
  return order.flatMap((g) =>
    catalog
      .filter((f) => f.group === g)
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((f) => ({ value: f.key, label: f.label, group: groupLabel(g), custom: g === "Custom" })),
  );
};

/**
 * The condition builder of automations over the People table's field catalogue, writing the `Segment`: conditions
 * joined by And or Or, with dashed groups one level deep. A plain "and" list is written as flat `filters`; anything
 * else as `group`. The time-off and process "Only when" is a different DSL (`EventConditionBuilder`).
 */
export const ConditionBuilder: React.FC<
  ConditionBuilderProps & {
    /** Start with one condition whose field list is open — "Add a condition" was just pressed. */
    autoOpen?: boolean;
    /** The last condition was removed — a caller that shows "Add a condition" in its place goes back to it. */
    onEmpty?: () => void;
    /** Inside a split's path box: the operator is narrower so the value keeps room. */
    narrow?: boolean;
  }
> = ({ value, readOnly = false, onChange, count, autoOpen = false, onEmpty, narrow = false }) => {
  const t = useTranslations("automationsSettings");
  const { catalog, dtos, isLoading } = useConditionFields();
  const fieldOptions = useFieldOptions(catalog);
  const [seed] = React.useState(() => {
    const read = treeFromSegment(value);
    if (read.tree.items.length === 0 && autoOpen) return { ...read, tree: treeOfRows([blankRow()]) };
    return read;
  });
  const [tree, setTree] = React.useState<ConditionTree<ConditionRow>>(seed.tree);
  const [mixed, setMixed] = React.useState(!seed.exact);
  const emitted = React.useRef<typeof value>(value);

  // A change from outside (Undo, another version) re-seeds the tree; our own echo does not.
  React.useEffect(() => {
    if (!sameFilters(value, emitted.current)) {
      emitted.current = value;
      const read = treeFromSegment(value);
      setTree(read.tree);
      setMixed(!read.exact);
    }
  }, [value]);

  if (readOnly) {
    return (
      <div className="flex flex-col gap-3">
        <ConditionSummaryList segment={value} catalog={catalog} dtos={dtos} />
        {count && <MatchCount count={count} />}
      </div>
    );
  }

  const commit = (next: ConditionTree<ConditionRow>) => {
    setTree(next);
    const segment = segmentFromTree(next, value);
    emitted.current = segment;
    onChange(segment);
  };
  const firstBlank = seed.tree.items[0]?.kind === "row" && !seed.tree.items[0].row.key ? seed.tree.items[0].row.id : null;

  return (
    <div className="flex flex-col gap-3">
      {mixed && <MistNote>{t("conditions.mixedNote")}</MistNote>}
      <ConditionTreeEditor<ConditionRow>
        tree={tree}
        setLocal={setTree}
        commit={commit}
        blank={blankRow}
        rowKey={(r) => r.id}
        picked={(r) => Boolean(r.key)}
        initialOpen={autoOpen ? firstBlank : null}
        onEmpty={onEmpty}
        renderRow={({ row, autoOpen: open, onChange: change, onRemove }) => (
          <ConditionRowCard
            row={row}
            catalog={catalog}
            dtos={dtos}
            fieldOptions={fieldOptions}
            loading={isLoading}
            autoOpen={open}
            narrow={narrow}
            onPickField={(key) => {
              const field = catalog.find((f) => f.key === key);
              change({ ...row, key, op: field?.operators[0] ?? null, value: "", valueTo: "", values: [] });
            }}
            onPatch={(changes) => change({ ...row, ...changes })}
            onRemove={onRemove}
          />
        )}
      />
      {count && <MatchCount count={count} />}
    </div>
  );
};

const ConditionRowCard: React.FC<{
  row: ConditionRow;
  catalog: AudienceField[];
  dtos: FieldDTO[];
  fieldOptions: PickOption[];
  loading: boolean;
  autoOpen: boolean;
  narrow: boolean;
  onPickField: (key: string) => void;
  onPatch: (changes: Partial<ConditionRow>) => void;
  onRemove: () => void;
}> = ({ row, catalog, dtos, fieldOptions, loading, autoOpen, narrow, onPickField, onPatch, onRemove }) => {
  const t = useTranslations("automationsSettings");
  const operatorWidth = narrow ? "w-[84px]" : "w-[108px]";
  const field = catalog.find((f) => f.key === row.key) ?? null;
  const dto = dtos.find((d) => d.id === row.key) ?? null;
  const [fieldOpen, setFieldOpen] = React.useState(autoOpen);
  return (
    <ConditionCard
      removeLabel={t("conditions.remove")}
      onRemove={onRemove}
      first={
        <CompactPick
          options={fieldOptions}
          value={row.key || null}
          onChange={onPickField}
          placeholder={t("conditions.pickField")}
          emptyLabel={t("common.noFieldsMatch")}
          ariaLabel={t("conditions.field")}
          open={fieldOpen}
          onOpenChange={setFieldOpen}
          loading={loading}
        />
      }
      second={
        field && row.op ? (
          <>
            <div className={cn(operatorWidth, "shrink-0")}>
              <CompactPick
                options={field.operators.map((op) => ({ value: op, label: t(`operator.${op}`) }))}
                value={row.op}
                onChange={(op) => onPatch({ op: op as AudienceOperator, value: "", valueTo: "", values: [] })}
                placeholder={t("conditions.pickOperator")}
                emptyLabel={t("conditions.noValues")}
                ariaLabel={t("conditions.operator")}
              />
            </div>
            <ConditionValue field={field} dto={dto} row={row} onPatch={onPatch} />
          </>
        ) : (
          // Before a field is picked they look like any select; pressing one opens the field list.
          <>
            <div className={cn(operatorWidth, "shrink-0")}>
              <PendingPick placeholder={t("conditions.is")} ariaLabel={t("conditions.operator")} onPress={() => setFieldOpen(true)} />
            </div>
            <div className="min-w-0 flex-1">
              <PendingPick placeholder={t("conditions.pickValue")} ariaLabel={t("conditions.value")} onPress={() => setFieldOpen(true)} />
            </div>
          </>
        )
      }
    />
  );
};
