"use client";

import { FC, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ForbiddenError } from "@/components/clients/exceptions";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { RequestTimeOffModal } from "@/components/modules/calendar/components/UserTimeOffBalances/RequestTimeOffModal";
import { COMPANY_CALENDAR_ABSENCES_QUERY_KEY } from "@/components/modules/calendar/hooks/useCompanyCalendar";

export type BoardRequest = { userId: string; name: string; start: string; end: string };

type Props = {
  request: BoardRequest;
  onClose: () => void;
};

/**
 * Requesting leave from the board, for oneself or on a colleague's row, with the days dragged across. Whether it may
 * be filed for this person is the server's answer: a refusal comes back into the dialog like any other.
 */
export const BoardRequestTimeOff: FC<Props> = ({ request, onClose }) => {
  const t = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const { userId: me } = useCurrentUser();
  const { data: balances, isLoading, isError, error, refetch } = useEmployeeTimeOffBalancesByUser({
    userId: request.userId,
  });
  const { data: policies } = useTimeOffPolicies();
  const policyMap = useMemo(() => new Map((policies ?? []).map((p) => [p.id, p])), [policies]);

  const close = () => {
    // The new request is a pill on the board.
    void queryClient.invalidateQueries({ queryKey: [COMPANY_CALENDAR_ABSENCES_QUERY_KEY] });
    onClose();
  };

  if (isLoading) return null;

  if (isError || !balances || balances.length === 0) {
    return (
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("request.title")}</DialogTitle>
            <DialogDescription>
              {isError
                ? t(error instanceof ForbiddenError ? "boardRequest.noAccess" : "boardRequest.loadFailed", { name: request.name })
                : t("boardRequest.noPolicy", { name: request.name })}
            </DialogDescription>
          </DialogHeader>
          {isError ? <ErrorState compact error={error} onRetry={() => void refetch()} /> : null}
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              {tCommon("actions.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <RequestTimeOffModal
      isOpen
      userId={request.userId}
      balances={balances}
      policyMap={policyMap}
      initialStartDate={request.start}
      initialEndDate={request.end}
      // Otherwise a colleague's request looks like one's own, with their balance easy to misread as yours.
      forName={request.userId === me ? undefined : request.name}
      onCloseAction={close}
    />
  );
};
