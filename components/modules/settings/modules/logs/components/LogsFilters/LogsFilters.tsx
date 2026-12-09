"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { DatePicker } from "@/components/ui/DatePicker";
import { Button } from "@/components/desact/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/desact/select";
import type { ActivityCatalog, ActivityLogFilters } from "@/models/activityLog";

const ANY = "__any__";

/**
 * The filters over what a row is actually stored by. The action select is grouped by module — there are close
 * to two hundred actions. Deliberately no free-text filter over the metadata, which varies by event; the search
 * matches the three names snapshotted on the row.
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
    Boolean(value.module || value.action || value.verb || value.actorType || value.from || value.to);

  return (
    <div className="flex flex-wrap items-center gap-2">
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

      <Select
        value={value.module ?? ANY}
        onValueChange={(next) => set({ module: next === ANY ? undefined : next, action: undefined })}
      >
        <SelectTrigger className="w-[11rem]">
          <SelectValue placeholder={t("module")}/>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>{t("allModules")}</SelectItem>
          {(catalog?.modules ?? []).map((module) => (
            <SelectItem key={module.code} value={module.code}>
              {module.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={value.action ?? ANY}
        onValueChange={(next) => set({ action: next === ANY ? undefined : next })}
      >
        <SelectTrigger className="w-[15rem]">
          <SelectValue placeholder={t("action")}/>
        </SelectTrigger>
        <SelectContent className="max-h-80">
          <SelectItem value={ANY}>{t("allActions")}</SelectItem>
          {[...actionsByModule.entries()]
            .filter(([module]) => !value.module || module === value.module)
            .map(([module, actions]) => (
              <SelectGroup key={module}>
                <SelectLabel>{moduleLabel(module)}</SelectLabel>
                {actions.map((action) => (
                  <SelectItem key={action.code} value={action.code}>
                    {action.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
        </SelectContent>
      </Select>

      <Select
        value={value.verb ?? ANY}
        onValueChange={(next) => set({ verb: next === ANY ? undefined : next })}
      >
        <SelectTrigger className="w-[11rem]">
          <SelectValue placeholder={t("kind")}/>
        </SelectTrigger>
        <SelectContent className="max-h-80">
          {/* The question the page is opened for on a bad day: every deletion, anywhere. */}
          <SelectItem value={ANY}>{t("anyKind")}</SelectItem>
          {(catalog?.verbs ?? []).map((verb) => (
            <SelectItem key={verb.code} value={verb.code}>
              {verb.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={value.actorType ?? ANY}
        onValueChange={(next) => set({ actorType: next === ANY ? undefined : next })}
      >
        <SelectTrigger className="w-[10rem]">
          <SelectValue placeholder={t("doneBy")}/>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>{t("anyone")}</SelectItem>
          <SelectItem value="USER">{t("actorUser")}</SelectItem>
          <SelectItem value="SYSTEM">{t("actorSystem")}</SelectItem>
          <SelectItem value="INTEGRATION">{t("actorIntegration")}</SelectItem>
        </SelectContent>
      </Select>

      {active && (
        <Button type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            onChange({ search: value.search, targetUserId: value.targetUserId, objectType: undefined })
          }
        >
          <Icon icon={Cancel01Icon} size="sm" />
          {tCommon("actions.clear")}
        </Button>
      )}
    </div>
  );
};
