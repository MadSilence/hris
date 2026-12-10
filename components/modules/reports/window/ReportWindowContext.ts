"use client";

import * as React from "react";

export type ReportWindowControl = {
  /** The report open in the window: a ready report's key or a saved report's id. */
  openId: string | null;
  open: (id: string) => void;
  close: () => void;
};

export const ReportWindowContext = React.createContext<ReportWindowControl | null>(null);

/** The report window of the page, or null where no page holds one (a test, Home before it has one). */
export const useReportWindow = (): ReportWindowControl | null => React.useContext(ReportWindowContext);

/** The window's own address: `/reports/{id}`, so a link opens the page with the window on it. */
export const reportAddress = (id: string): string => `/reports/${encodeURIComponent(id)}`;

const ADDRESS = /^\/reports\/([^/]+)\/?$/;

/** The report an address opens, or null for any other page under Reports. */
export const reportIdOfPath = (path: string): string | null => {
  const match = ADDRESS.exec(path);
  if (!match || match[1] === "category") return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
};
