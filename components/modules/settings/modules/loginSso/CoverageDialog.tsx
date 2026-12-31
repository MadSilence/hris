"use client";

import { useTranslations } from "next-intl";
import { Dialog, DialogCancel, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { TwoStepCoverageList } from "@/components/modules/mfa/components";

/** Who the saved two-step rule covers, and whether each has set it up. */
export const CoverageDialog: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-3xl">
        <DialogTitle className="sr-only">{t("mfa.security.coverage.title")}</DialogTitle>
        <TwoStepCoverageList />
        <div className="flex justify-end">
          <DialogCancel onClick={onClose}>{tCommon("actions.close")}</DialogCancel>
        </div>
      </DialogContent>
    </Dialog>
  );
};
