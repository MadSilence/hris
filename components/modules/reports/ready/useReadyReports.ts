"use client";

import * as React from "react";
import { useAccess } from "@/components/auth";
import { canAccess, isSystemOwner } from "@/models/access";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { useReportTemplates } from "../hooks";
import { readyReportsFrom, REPORT_CATEGORIES } from "./readyReports";

/** Pay is only for people whose salary right reaches past themselves: others have no Pay section, chip or page. */
export const useSeesPay = (): boolean => {
  const { access } = useAccess();
  if (!canAccess({ access, resource: "PEOPLE.SALARY", action: "VIEW" })) return false;
  if (isSystemOwner(access)) return true;
  return (access?.permissions?.["PEOPLE.SALARY"]?.VIEW ?? []).some((scope) => scope !== "SELF");
};

/** The ready reports this reader is offered, and the categories they fall in. */
export const useReadyReports = () => {
  const query = useReportTemplates();
  const seesPay = useSeesPay();
  // A company with Attendance off has no Attendance category; the server leaves its reports out too.
  const attendanceOn = useUserSettings().data?.attendanceOn !== false;
  const reports = React.useMemo(
    () => readyReportsFrom(query.data ?? [])
      .filter((r) => (seesPay || r.category !== "PAY") && (attendanceOn || r.category !== "ATTENDANCE")),
    [query.data, seesPay, attendanceOn],
  );
  const categories = React.useMemo(
    () => REPORT_CATEGORIES.filter((c) => (c !== "PAY" || seesPay) && (c !== "ATTENDANCE" || attendanceOn)),
    [seesPay, attendanceOn],
  );
  return { ...query, reports, categories, seesPay };
};
