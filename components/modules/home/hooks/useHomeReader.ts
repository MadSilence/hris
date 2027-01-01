"use client";

import { useMemo } from "react";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import type { HomeReader } from "../widgets/catalogue";

/**
 * What decides, beside the rights, which widgets the reader has. Whoever arranges Home asks here: a fact one of them
 * missed would save a place for a widget Home does not draw. `settled` is false until the first answer, not for retries.
 */
export const useHomeReader = (): { reader: HomeReader; settled: boolean } => {
  const { userId } = useCurrentUser();
  const attendanceTracked = useUserSettings().data?.attendanceTracked;
  const balances = useEmployeeTimeOffBalancesByUser({ userId: userId ?? "" });
  const hasTimeOffPolicy = balances.data ? balances.data.length > 0 : undefined;
  const reader = useMemo(() => ({ attendanceTracked, hasTimeOffPolicy }), [attendanceTracked, hasTimeOffPolicy]);
  return { reader, settled: !(balances.isLoading && balances.failureCount === 0) };
};
