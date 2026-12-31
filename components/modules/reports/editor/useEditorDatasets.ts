"use client";

import { useQueries } from "@tanstack/react-query";
import type { ReportDataset, ReportDatasetDTO } from "@/api/modules/reports/dto";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { reportQueryKeys } from "../hooks";
import type { EditorDataset } from "./editorCatalogue";

/** The datasets the editor's lists are made of; Reviews joins when its screens do. */
export const EDITOR_DATASETS: readonly ReportDataset[] = ["PEOPLE", "TIME_OFF", "ATTENDANCE", "LIFECYCLE", "SALARY", "PUBLIC_HOLIDAYS"];

/**
 * Every dataset's fields and measures, as this reader may use them. One the reader may not open — or a module the
 * company does not use — answers with a refusal and simply has no group; only People failing fails the editor.
 */
export const useEditorDatasets = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  // A company with Attendance off offers nothing of it to count.
  const attendanceOn = useUserSettings().data?.attendanceOn !== false;
  return useQueries({
    queries: EDITOR_DATASETS.filter((dataset) => attendanceOn || dataset !== "ATTENDANCE").map((dataset) => ({
      queryKey: reportQueryKeys.datasets(dataset),
      queryFn: () => internalApiClient.get<ReportDatasetDTO>(`/reports/datasets?dataset=${dataset}`),
      enabled,
      retry: false,
    })),
    combine: (results) => ({
      datasets: results.flatMap((q) => (q.data ? [q.data as EditorDataset] : [])),
      isLoading: results[0].isLoading,
      error: results[0].error,
      refetch: () => results.forEach((q) => void q.refetch()),
    }),
  });
};
