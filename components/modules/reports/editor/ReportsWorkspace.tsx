"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { readReportDraft } from "@/lib/reportDraftHandoff";
import { useReportTemplates } from "../hooks";
import { useReadyReports } from "../ready";
import { ReportWindowProvider, useReportWindow } from "../window";
import { isSavedReportKey } from "./savedReportKey";
import { ReportEditor, type EditorSource } from "./ReportEditor";
import { useCanMakeReports } from "./NewReport";

/**
 * The report window over every Reports page, with Edit: the window gives way to the editor, and comes back on the
 * report that was saved — or on the one it was, if the editor closed without saving.
 */
export const ReportsWorkspace: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [editing, setEditing] = React.useState<string | null>(null);
  const canMake = useCanMakeReports();
  return (
    <ReportWindowProvider onEdit={canMake ? setEditing : undefined}>
      {children}
      <EditHost id={editing} onDone={() => setEditing(null)} />
      <DraftHost />
    </ReportWindowProvider>
  );
};

/**
 * `?draft=`: a report drafted in the chat, opened in the editor unsaved. Saving it opens the report saved; closing
 * leaves Reports as it was.
 */
const DraftHost: React.FC = () => {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const control = useReportWindow();
  const key = params.get("draft");
  const savedAs = React.useRef<string | null>(null);
  const source: EditorSource | null = React.useMemo(() => {
    if (!key) return null;
    const draft = readReportDraft(key);
    return draft ? { kind: "drafted", key, ...draft } : null;
  }, [key]);
  return (
    <ReportEditor
      open={source !== null}
      source={source}
      onSaved={(saved) => {
        savedAs.current = saved;
      }}
      onClose={() => {
        const back = savedAs.current;
        savedAs.current = null;
        if (!back) {
          router.replace(pathname);
          return;
        }
        // Synchronously, before the report window remembers where to go back to: router.replace lands later, and the
        // window would return to the drafted address and open the draft again.
        window.history.replaceState(null, "", pathname);
        control?.open(back);
      }}
    />
  );
};

const EditHost: React.FC<{ id: string | null; onDone: () => void }> = ({ id, onDone }) => {
  const control = useReportWindow();
  const ready = useReadyReports();
  const templates = useReportTemplates(id !== null && !isSavedReportKey(id));
  const savedAs = React.useRef<string | null>(null);

  // Two windows are never open at once: the report window closes as its editor opens.
  React.useEffect(() => {
    if (id && control?.openId === id) control.close();
  }, [id, control]);

  const source: EditorSource | null = React.useMemo(() => {
    if (!id) return null;
    if (isSavedReportKey(id)) return { kind: "saved", id };
    const report = ready.reports.find((r) => r.key === id);
    if (!report) return null;
    return { kind: "template", report, dropped: templates.data?.find((t) => t.key === id)?.dropped ?? [], copy: true };
  }, [id, ready.reports, templates.data]);

  return (
    <ReportEditor
      open={source !== null}
      source={source}
      onSaved={(saved) => {
        savedAs.current = saved;
      }}
      onClose={() => {
        const back = savedAs.current ?? id;
        savedAs.current = null;
        onDone();
        if (back) control?.open(back);
      }}
    />
  );
};
