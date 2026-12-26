"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { useAssignedUsers } from "@/components/audience/assignment/hooks/useAssignedUsers";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import { Button } from "@/components/desact/button";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { messageForError } from "@/lib/errors/errorMessages";

type People = ReturnType<typeof useAssignedUsers>;

/** Nobody could be read. Once some people are listed they stay, whatever a later read answers. */
export const isUnread = (people: People): boolean => Boolean(people.error) && people.items.length === 0;

export const PeopleUnread: React.FC<{ people: People }> = ({ people }) =>
  people.error instanceof ForbiddenError ? (
    <AccessDenied compact />
  ) : (
    <ErrorState error={people.error} onRetry={() => void people.refetch()} />
  );

/** Under the people: that some are left out, that more could not be read, and the button that reads them. */
export const MorePeople: React.FC<{ people: People }> = ({ people }) => {
  const t = useTranslations("settings.shared.assignedPanel");
  const limited = people.limited && people.items.length > 0;
  if (!people.hasNextPage && !limited) return null;
  return (
    <div className="flex flex-col items-center gap-2 border-t border-divider py-3">
      {limited && <p className="text-hint text-tertiary">{t("limited")}</p>}
      {people.hasNextPage && (
        <>
          <FormError message={people.isFetchNextPageError ? messageForError(people.error) : null} />
          <Button type="button" variant="secondary" size="sm" loading={people.isFetchingNextPage} onClick={() => void people.fetchNextPage()}>
            {t("loadMore")}
          </Button>
        </>
      )}
    </div>
  );
};
