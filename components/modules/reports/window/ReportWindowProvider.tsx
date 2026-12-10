"use client";

import * as React from "react";
import { ReportWindowHost } from "./ReportWindow";
import { ReportWindowContext, reportAddress, reportIdOfPath, type ReportWindowControl } from "./ReportWindowContext";

/**
 * Holds the report window over whatever Reports page is under it. Opening writes the report's address into the
 * history without a navigation, so the page and its scroll stay; Back, Close, Esc or a click outside returns to the
 * page that was there.
 */
export const ReportWindowProvider: React.FC<{ children: React.ReactNode; onEdit?: (id: string) => void }> = ({
  children,
  onEdit,
}) => {
  const [openId, setOpenId] = React.useState<string | null>(null);
  const pushed = React.useRef<string | null>(null);

  React.useEffect(() => {
    const onPop = () => {
      const id = reportIdOfPath(window.location.pathname);
      setOpenId(id);
      if (!id) pushed.current = null;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const open = React.useCallback((id: string) => {
    setOpenId(id);
    if (reportIdOfPath(window.location.pathname) === id) return;
    pushed.current = `${window.location.pathname}${window.location.search}`;
    window.history.pushState(null, "", reportAddress(id));
  }, []);

  const close = React.useCallback(() => {
    setOpenId(null);
    if (pushed.current !== null) {
      pushed.current = null;
      window.history.back();
      return;
    }
    if (reportIdOfPath(window.location.pathname)) window.history.replaceState(null, "", "/reports");
  }, []);

  const control = React.useMemo<ReportWindowControl>(() => ({ openId, open, close }), [openId, open, close]);

  return (
    <ReportWindowContext.Provider value={control}>
      {children}
      <ReportWindowHost reportId={openId} onClose={close} onEdit={onEdit} />
    </ReportWindowContext.Provider>
  );
};

/** A page opened at a report's address: the window opens over it at once. */
export const OpenReportOnLoad: React.FC<{ id: string }> = ({ id }) => {
  const control = React.useContext(ReportWindowContext);
  const opened = React.useRef(false);
  React.useEffect(() => {
    if (opened.current || !control) return;
    opened.current = true;
    control.open(id);
  }, [control, id]);
  return null;
};
