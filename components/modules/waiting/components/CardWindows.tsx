"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { FinishProfileWindow } from "@/components/modules/organization/modules/profile/components/DetailsRequest";
import { DeclineChangeDialog } from "@/components/modules/profileChanges";
import { DeclineLeaveDialog } from "@/components/modules/timeOff/DeclineLeaveDialog";
import { useChangeLine } from "@/components/modules/waiting/hooks/useChangeLine";
import { finishFields } from "@/components/modules/waiting/lib/cards";
import type { DeckCard } from "@/components/modules/waiting/lib/deck";

/** The windows a waiting card is answered in without leaving the page: finishing one's profile, and the two declines. */
export const CardWindows: React.FC<{
  card: DeckCard;
  finishing: boolean;
  onFinishingClose: () => void;
  declining: boolean;
  onDecliningClose: () => void;
  onDeclined?: () => void;
  /** Whose time off it is, and its policy: the card itself holds only ids. */
  firstName?: string | null;
  policyName?: string | null;
}> = ({ card, finishing, onFinishingClose, declining, onDecliningClose, onDeclined, firstName, policyName }) => {
  const t = useTranslations("home");
  const changeLine = useChangeLine();

  if (card.kind === "PROFILE" && finishing) {
    return (
      <FinishProfileWindow
        userId={card.userId}
        fields={finishFields(card.fields, t("waitingOnYou.profile.emergencyContact"))}
        onCloseAction={onFinishingClose}
      />
    );
  }
  if (card.kind === "PROFILE_CHANGE" && declining) {
    return (
      <DeclineChangeDialog
        userId={card.change.person.id}
        firstName={card.change.firstName}
        what={card.change.what}
        value={changeLine(card.change)}
        ids={card.change.fields.map((f) => f.id)}
        onClose={onDecliningClose}
        onDeclined={onDeclined}
      />
    );
  }
  if (card.kind === "TIME_OFF") {
    const { id, version, startDate, endDate, startPart, endPart, fromHour, toHour } = card.request;
    return (
      <DeclineLeaveDialog
        target={declining
          ? { requestId: id, version, startDate, endDate, startPart, endPart, fromHour, toHour, policyName, firstName }
          : null}
        onClose={onDecliningClose}
        onDeclined={onDeclined}
      />
    );
  }
  return null;
};
