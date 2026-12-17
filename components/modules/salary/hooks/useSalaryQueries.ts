"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { PayPeriodsDTO, PersonOvertime, SalaryChangesDTO, SalaryOverviewDTO } from "@/models/salary";
import {
  createSalaryChangeAction,
  createSalaryExtraAction,
  deleteSalaryChangeAction,
  deleteSalaryExtraAction,
  updateSalaryChangeAction,
  updateSalaryExtraAction,
} from "@/components/modules/salary/actions/salaryActions";

/**
 * Every Salary key starts with `SALARY`; a person's keys with the person, so one invalidation after a change reads
 * their tab, All changes and the pay periods again — and the Salary page, whose rows carry the same salaries.
 */
export const salaryQueryKeys = {
  root: ["SALARY"] as const,
  person: (userId: string) => ["SALARY", "PERSON", userId] as const,
  overview: (userId: string) => ["SALARY", "PERSON", userId, "OVERVIEW"] as const,
  changes: (userId: string, year: number | null) => ["SALARY", "PERSON", userId, "CHANGES", year] as const,
  payPeriods: (userId: string, year: number | null) => ["SALARY", "PERSON", userId, "PAY_PERIODS", year] as const,
  overtime: (userId: string) => ["SALARY", "PERSON", userId, "OVERTIME"] as const,
  page: ["SALARY", "PAGE"] as const,
};

const yearQuery = (year: number | null) => (year === null ? "" : `?year=${year}`);

/** The tab: the short view for oneself, the full one for whoever holds the right. */
export const useSalaryOverview = (userId: string) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<SalaryOverviewDTO>({
    queryKey: salaryQueryKeys.overview(userId),
    queryFn: () => internalApiClient.get<SalaryOverviewDTO>(`/users/${userId}/salary`),
  });
};

/** All changes, by year; `null` is All. */
export const useSalaryChanges = (userId: string, year: number | null, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<SalaryChangesDTO>({
    queryKey: salaryQueryKeys.changes(userId, year),
    queryFn: () => internalApiClient.get<SalaryChangesDTO>(`/users/${userId}/salary/changes${yearQuery(year)}`),
    enabled,
    placeholderData: keepPreviousData,
  });
};

/** The Pay periods window; `null` opens on the latest year with a period. */
export const usePayPeriods = (userId: string, year: number | null, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PayPeriodsDTO>({
    queryKey: salaryQueryKeys.payPeriods(userId, year),
    queryFn: () => internalApiClient.get<PayPeriodsDTO>(`/users/${userId}/salary/pay-periods${yearQuery(year)}`),
    enabled,
    placeholderData: keepPreviousData,
  });
};

/** How the person's overtime is given back; read only where the reader may see their pay. */
export const usePersonOvertime = (userId: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PersonOvertime>({
    queryKey: salaryQueryKeys.overtime(userId),
    queryFn: () => internalApiClient.get<PersonOvertime>(`/users/${userId}/overtime`),
    enabled: enabled && Boolean(userId),
  });
};

export const useInvalidateSalary = (userId: string) => {
  const client = useQueryClient();
  return useCallback(
    () =>
      Promise.all([
        client.invalidateQueries({ queryKey: salaryQueryKeys.person(userId) }),
        client.invalidateQueries({ queryKey: salaryQueryKeys.page }),
      ]),
    [client, userId],
  );
};

/** A refusal carried out of an action: the catalogue's words, with the backend's code and fields to branch on. */
export class SalaryActionError extends Error {
  public readonly code?: string;
  public readonly fieldErrors?: Record<string, string>;
  public constructor(message: string, code?: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = "SalaryActionError";
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export const unwrapSalary = <T,>(result: ActionResult<T>): T => {
  if (result.status === ActionStatus.ERROR) {
    throw new SalaryActionError(result.errorMessage ?? "", result.code, result.fieldErrors);
  }
  return result.data as T;
};

/** One server action as a mutation; the person's salary is read again after it. */
const useSalaryMutation = <I, T>(userId: string, action: (input: I) => Promise<ActionResult<T>>) => {
  const invalidate = useInvalidateSalary(userId);
  return useMutation<T, Error, I>({
    mutationFn: async (input: I) => unwrapSalary(await action(input)),
    onSuccess: () => void invalidate(),
  });
};

export const useCreateSalaryChange = (userId: string) => useSalaryMutation(userId, createSalaryChangeAction);
export const useUpdateSalaryChange = (userId: string) => useSalaryMutation(userId, updateSalaryChangeAction);
export const useDeleteSalaryChange = (userId: string) => useSalaryMutation(userId, deleteSalaryChangeAction);
export const useCreateSalaryExtra = (userId: string) => useSalaryMutation(userId, createSalaryExtraAction);
export const useUpdateSalaryExtra = (userId: string) => useSalaryMutation(userId, updateSalaryExtraAction);
export const useDeleteSalaryExtra = (userId: string) => useSalaryMutation(userId, deleteSalaryExtraAction);
