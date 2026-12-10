"use client";

import * as React from "react";
import { useAccess } from "@/components/auth";
import { canAccess } from "@/models/access";
import { NewReportDialog } from "./NewReportDialog";
import { ReportEditor, type EditorSource } from "./ReportEditor";

/** Making reports — New report and Edit — is for a reader who may edit reports; others never see the button. */
export const useCanMakeReports = (): boolean => {
  const { access } = useAccess();
  return canAccess({ access, resource: "REPORTS.REPORT", action: "EDIT" });
};

/**
 * New report from start to end: the start window, then the editor on a template or a blank report. The start closes
 * as the editor opens; closing the editor ends it.
 */
export const NewReport: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: (id: string) => void;
}> = ({ open, onOpenChange, onSaved }) => {
  const [source, setSource] = React.useState<EditorSource | null>(null);
  return (
    <>
      <NewReportDialog
        open={open && source === null}
        onOpenChange={(next) => {
          if (!next) onOpenChange(false);
        }}
        onStart={setSource}
      />
      <ReportEditor
        open={open && source !== null}
        source={source}
        onSaved={onSaved}
        onClose={() => {
          setSource(null);
          onOpenChange(false);
        }}
      />
    </>
  );
};
