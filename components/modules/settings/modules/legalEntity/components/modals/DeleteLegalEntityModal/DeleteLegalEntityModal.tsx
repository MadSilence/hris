"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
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
import { LegalEntity } from "@/models/legalEntity";
import type { DetachedPeopleImpact } from "@/models/user/DetachedPeopleImpact";
import { FormError } from "@/components/feedback/FormError";
import { DetachedPeopleNotice } from "@/components/modules/settings/shared/DetachedPeopleNotice";
import { AssignmentRulesNotice } from "@/components/modules/settings/shared/AssignmentRulesNotice";

type DeleteLegalEntityModalProps = {
  isOpen: boolean;
  isLoading?: boolean;
  onConfirmAction: () => void;
  onRequestCloseAction: () => void;
  entity: LegalEntity;
  /** Who deleting detaches. */
  impact?: DetachedPeopleImpact;
  impactLoading?: boolean;
  impactError?: boolean;
  /** A refusal of the delete, shown inside the dialog, which stays open. */
  errorMessage?: string | null;
};

/** The same shape as the office's delete (`DeleteOfficeModal`): one flow, one dialog. */
export const DeleteLegalEntityModal: FC<DeleteLegalEntityModalProps> = ({
  isOpen,
  isLoading = false,
  onConfirmAction,
  onRequestCloseAction,
  entity,
  impact,
  impactLoading,
  impactError,
  errorMessage,
}) => {
  const t = useTranslations("structure.legalEntities");
  const tCommon = useTranslations("common");
  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && !isLoading && onRequestCloseAction()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("delete.title", { name: entity?.name ?? "" })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("delete.body")}
          </AlertDialogDescription>
          <DetachedPeopleNotice impact={impact} isLoading={impactLoading} isError={impactError} kind="legalEntity" />
          <AssignmentRulesNotice count={impact?.assignmentRuleCount} automations={impact?.automations} isError={impactError} />
        </AlertDialogHeader>
        <FormError message={errorMessage} />
        <AlertDialogFooter>
          {/* No onClick on Cancel: AlertDialogCancel already closes the dialog, which fires onOpenChange. */}
          <AlertDialogCancel disabled={isLoading}>{tCommon("actions.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            disabled={isLoading || impactLoading}
            destructive
            onClick={(event) => {
              event.preventDefault();
              onConfirmAction();
            }}
          >
            {tCommon("actions.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
