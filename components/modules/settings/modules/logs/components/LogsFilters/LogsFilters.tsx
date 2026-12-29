"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { DatePicker } from "@/components/ui/DatePicker";
import { Button } from "@/components/desact/button";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import type { ActivityCatalog, ActivityLogFilters } from "@/models/activityLog";

const ANY = "__any__";

/**
 * The filters over what a row is actually stored by. The action list is grouped by module — there are close
 * to two hundred actions. Deliberately no free-text filter over the metadata, which varies by event; the search
 * matches the three names snapshotted on the row. No box of its own: the filters wrap together with the search.
 */
export const LogsFilters: React.FC<{
  catalog: ActivityCatalog | undefined;
  value: ActivityLogFilters;
  onChange: (next: ActivityLogFilters) => void;
}> = ({ catalog, value, onChange }) => {
  const t = useTranslations("settings.logs.filters");
  const tCommon = useTranslations("common");
  const set = (patch: Partial<ActivityLogFilters>) => onChange({ ...value, ...patch });

  const actionsByModule = React.useMemo(() => {
    const grouped = new Map<string, { code: string; label: string }[]>();
    (catalog?.actions ?? []).forEach((action) => {
      const list = grouped.get(action.module) ?? [];
      list.push({ code: action.code, label: action.label });
      grouped.set(action.module, list);
    });
    return grouped;
  }, [catalog]);

  const moduleLabel = (code: string) =>
    catalog?.modules.find((module) => module.code === code)?.label ?? code;

  const active =
    Boolean(value.module || value.action || value.verb || value.actorType || value.via || value.from || value.to
      || value.actorUserId || value.targetUserId);

  return (
    <div className="contents">
      <DatePicker
        value={value.from?.slice(0, 10) ?? ""}
        onChange={(date) => set({ from: date ? `${date}T00:00:00` : undefined })}
        placeholder={t("from")}
        className="w-[9.5rem]"
      />
      <DatePicker
        value={value.to?.slice(0, 10) ?? ""}
        onChange={(date) => set({ to: date ? `${date}T23:59:59` : undefined })}
        placeholder={t("to")}
        className="w-[9.5rem]"
      />

      <SearchableSelect
        aria-label={t("module")}
        options={[
          ...(catalog?.modules ?? []).map((module) => ({ value: module.code, label: module.label })),
          { value: ANY, label: t("allModules"), special: true },
        ]}
        value={value.module ?? ANY}
        onChange={(next) => {
          if (next === (value.module ?? ANY)) return;
          set({ module: !next || next === ANY ? undefined : next, action: undefined });
        }}
        findLabel={t("findModule")}
        clearable={false}
        className="w-[10rem]"
      />

      <SearchableSelect
        aria-label={t("action")}
        options={[
          ...[...actionsByModule.entries()]
            .filter(([module]) => !value.module || module === value.module)
            .flatMap(([module, actions]) => actions.map((action) => ({ value: action.code, label: action.label, group: moduleLabel(module) }))),
          { value: ANY, label: t("allActions"), special: true },
        ]}
        value={value.action ?? ANY}
        onChange={(next) => set({ action: !next || next === ANY ? undefined : next })}
        findLabel={t("findAction")}
        clearable={false}
        className="w-[14rem]"
      />

      <SearchableSelect
        aria-label={t("kind")}
        options={[
          ...(catalog?.verbs ?? []).map((verb) => ({ value: verb.code, label: verb.label })),
          { value: ANY, label: t("anyKind"), special: true },
        ]}
        value={value.verb ?? ANY}
        onChange={(next) => set({ verb: !next || next === ANY ? undefined : next })}
        findLabel={t("findKind")}
        clearable={false}
        className="w-[9rem]"
      />

      <SearchableSelect
        aria-label={t("doneBy")}
        options={[
          { value: "USER", label: t("actorUser") },
          { value: "SYSTEM", label: t("actorSystem") },
          { value: "INTEGRATION", label: t("actorIntegration") },
          { value: ANY, label: t("anyone"), special: true },
        ]}
        value={value.actorType ?? ANY}
        onChange={(next) => set({ actorType: !next || next === ANY ? undefined : next })}
        findLabel={t("findDoneBy")}
        clearable={false}
        className="w-[9.5rem]"
      />

      <SearchableSelect
        aria-label={t("through")}
        options={[
          { value: "mcp", label: t("throughAssistant") },
          { value: ANY, label: t("throughAnything"), special: true },
        ]}
        value={value.via ?? ANY}
        onChange={(next) => set({ via: !next || next === ANY ? undefined : next })}
        findLabel={t("findThrough")}
        clearable={false}
        className="w-[11rem]"
      />

      {active && (
        <Button type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            onChange({ search: value.search })
          }
        >
          <Icon icon={Cancel01Icon} size="sm" />
          {tCommon("actions.clear")}
        </Button>
      )}
    </div>
  );
};
