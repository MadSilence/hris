"use client";

import * as React from "react";
import { useAccess } from "@/components/auth";
import { canAccess, isSystemOwner } from "@/models/access";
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
  const reports = React.useMemo(
    () => readyReportsFrom(query.data ?? []).filter((r) => seesPay || r.category !== "PAY"),
    [query.data, seesPay],
  );
  const categories = React.useMemo(
    () => REPORT_CATEGORIES.filter((c) => (c !== "PAY" || seesPay)),
    [seesPay],
  );
  return { ...query, reports, categories, seesPay };
};
