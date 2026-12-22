"use client";

import { useTranslations } from "next-intl";
import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/desact/alert-dialog";
import { Office } from "@/models/office";
import type { DetachedPeopleImpact } from "@/models/user/DetachedPeopleImpact";
import { FormError } from "@/components/feedback/FormError";
import { DetachedPeopleNotice } from "@/components/modules/settings/shared/DetachedPeopleNotice";
import { AssignmentRulesNotice } from "@/components/modules/settings/shared/AssignmentRulesNotice";

type DeleteOfficeModalProps = {
  isOpen: boolean;
  isLoading?: boolean;
  onConfirmAction: () => void;
  onRequestCloseAction: () => void;
  office: Office;
  /** Who deleting detaches. */
  impact?: DetachedPeopleImpact;
  impactLoading?: boolean;
  impactError?: boolean;
  /** A refusal of the delete, shown inside the dialog, which stays open. */
  errorMessage?: string | null;
};

export const DeleteOfficeModal: React.FC<DeleteOfficeModalProps> = ({
  isOpen,
  isLoading = false,
  onConfirmAction,
  onRequestCloseAction,
  office,
  impact,
  impactLoading,
  impactError,
  errorMessage,
}) => {
  const t = useTranslations("structure.offices");
  const tCommon = useTranslations("common");
  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && !isLoading && onRequestCloseAction()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("delete.title", { name: office?.name ?? "" })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("delete.body")}
          </AlertDialogDescription>
          <DetachedPeopleNotice impact={impact} isLoading={impactLoading} isError={impactError} kind="office" />
          <AssignmentRulesNotice count={impact?.assignmentRuleCount} automations={impact?.automations} isError={impactError} />
        </AlertDialogHeader>
        <FormError message={errorMessage} />
        <AlertDialogFooter>
          {/* No onClick on Cancel: AlertDialogCancel already closes the dialog, which fires
              onOpenChange — a handler here would call onRequestCloseAction twice. */}
          <AlertDialogCancel disabled={isLoading}>{tCommon("actions.cancel")}</AlertDialogCancel>
          <AlertDialogAction disabled={isLoading || impactLoading} destructive onClick={(event) => {
              event.preventDefault();
              onConfirmAction();
            }}>
            {tCommon("actions.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
