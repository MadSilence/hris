"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { UserSwitchIcon } from "@hugeicons/core-free-icons";

import { InlineAlert } from "@/components/desact/alert";
import { Avatar, AvatarFallback } from "@/components/desact/avatar";
import { Switch } from "@/components/desact/switch";
import { ActionStatus } from "@/components/models/ActionStatus";
import { chooseDelegateAction } from "@/components/modules/delegations/actions";
import { DELEGATIONS_QK, useDelegations, useOnLeaveNote } from "@/components/modules/delegations/hooks";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { DelegationPersonRef, DelegationsDTO } from "@/api/modules/delegations/dto";
import type { UserSettingsDTO } from "@/api/modules/firstRun/dto";
import { useShortDates } from "@/lib/date";
import { PreferenceRow, PreferencesPart, useSaveFailed, useSaveSetting, useSavedMark } from "./sheet";

const toPicked = (ref: DelegationPersonRef | null): PickedUser | null => {
  if (!ref) return null;
  const [firstName, ...rest] = (ref.name ?? "").split(" ");
  return { id: ref.id, firstName: firstName || null, lastName: rest.join(" ") || null };
};

const initialsOf = (name: string | null): string =>
  (name ?? "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

/**
 * Who decides for this person while they are on leave: one person for every leave, their line manager until they
 * pick somebody. While they are away both are asked and the first to answer wins. Below, whose decisions come to
 * the reader today.
 */
export const DelegatePart: React.FC<{ settings: UserSettingsDTO }> = ({ settings }) => {
  const t = useTranslations("preferences");
  const queryClient = useQueryClient();
  const save = useSaveSetting();
  const failed = useSaveFailed();
  const { show } = useSavedMark();
  const dates = useShortDates();
  const delegations = useDelegations();
  const on = settings.delegateApprovalsOnLeave;
  const data = delegations.data;
  const onLeave = useOnLeaveNote(on);

  const choose = async (user: PickedUser | null) => {
    const before = data;
    if (before && user) {
      const name = [user.preferredName || user.firstName, user.lastName].filter(Boolean).join(" ") || null;
      queryClient.setQueryData<DelegationsDTO>(DELEGATIONS_QK, { ...before, delegate: { id: user.id, name }, delegateLeft: null });
    }
    const result = await chooseDelegateAction(user?.id ?? null);
    if (result.status !== ActionStatus.SUCCESS || !result.data) {
      if (before) queryClient.setQueryData<DelegationsDTO>(DELEGATIONS_QK, before);
      failed("delegation", () => void choose(user), result);
      return;
    }
    queryClient.setQueryData<DelegationsDTO>(DELEGATIONS_QK, result.data);
    show("saved");
  };

  const toMe = (data?.received ?? []).filter((d) => d.active);
  const delegate = data?.delegate ?? null;
  const isManager = delegate != null && delegate.id === data?.lineManagerId;

  return (
    <PreferencesPart icon={UserSwitchIcon} title={t("parts.delegate")}>
      <PreferenceRow htmlFor="pref-delegate-on" label={t("delegate.on")}>
        <Switch
          id="pref-delegate-on"
          checked={on}
          onCheckedChange={(next) =>
            void save({ delegateApprovalsOnLeave: next }, { delegateApprovalsOnLeave: next }, "delegation")}
        />
      </PreferenceRow>

      {on && data && (
        <>
          {data.delegateLeft && (
            <InlineAlert tone="pending" className="my-2">
              {t("delegate.left", { name: data.delegateLeft.name ?? "" })}
            </InlineAlert>
          )}
          <PreferenceRow htmlFor="pref-delegate-to" label={t("delegate.to")} hint={t("delegate.toHint")} className="items-start pt-2">
            <div className="w-60">
              <UserPickerField
                id="pref-delegate-to"
                value={toPicked(delegate && isManager ? { ...delegate, name: t("delegate.lineManager", { name: delegate.name ?? "" }) } : delegate)}
                onChange={(user) => void choose(user)}
                placeholder={t("delegate.pick")}
                allowClear={false}
                noteFor={onLeave}
              />
            </div>
          </PreferenceRow>
        </>
      )}

      {toMe.length > 0 && (
        <div className="mt-4 border-t border-divider pt-4">
          <h3 className="text-hint font-medium text-tertiary">{t("delegate.delegatedToYou")}</h3>
          <ul className="mt-2 flex flex-col">
            {toMe.map((d) => (
              <li key={d.id} className="flex min-h-12 items-center justify-between gap-4">
                <span className="flex min-w-0 items-center gap-2.5">
                  <Avatar className="size-6"><AvatarFallback className="text-avatar-xs">{initialsOf(d.delegator.name)}</AvatarFallback></Avatar>
                  <span className="truncate text-body font-medium text-primary">{d.delegator.name}</span>
                  <span className="flex-none text-label font-normal text-tertiary">{dates.range(d.startDate, d.endDate)}</span>
                </span>
                <StatusBadge status="approved" label={t("delegate.inForce")} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </PreferencesPart>
  );
};
