"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import type { User } from "@/models/user/User";
import { useDateFormatter } from "@/lib/date";
import { ErrorState } from "@/components/feedback/ErrorState";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import {
  ProfileSectionCard,
} from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/components/ProfileSectionCard";
import { useUserEmployments } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";

const COLUMNS = [
  "profile.employments.columns.dates",
  "profile.employments.columns.position",
  "profile.employments.columns.department",
  "profile.employments.columns.manager",
  "profile.employments.columns.ended",
] as const;

const REASON_LABELS = {
  VOLUNTARY: "profile.terminate.reasons.voluntary",
  INVOLUNTARY: "profile.terminate.reasons.involuntary",
  END_OF_CONTRACT: "profile.terminate.reasons.endOfContract",
} as const;

const reasonKey = (reason: string) =>
  reason in REASON_LABELS ? REASON_LABELS[reason as keyof typeof REASON_LABELS] : null;

/**
 * The employments a person had before the current one, as each stood when it ended. Most people have none, and
 * then the panel is not drawn: an empty "earlier employments" on every profile would only be noise.
 */
export const EmploymentHistoryPanel: React.FC<{ user: User; className?: string }> = ({ user, className }) => {
  const t = useTranslations("organization");
  const formatDate = useDateFormatter();
  const { data, error, refetch } = useUserEmployments(user.id, user.hireDate);

  if (error) {
    return (
      <section aria-label={t("profile.employments.title")} className={className}>
        <ProfileSectionCard title={t("profile.employments.title")}>
          <ErrorState error={error} compact onRetry={() => void refetch()}/>
        </ProfileSectionCard>
      </section>
    );
  }
  if (!data?.length) return null;

  const day = (iso: string | null) => (iso ? formatDate(iso, { style: "medium" }) : "");

  return (
    <section aria-label={t("profile.employments.title")} className={className}>
      <ProfileSectionCard title={t("profile.employments.title")}>
        <Table>
          <TableHeader>
            <TableRow>
              {COLUMNS.map((column) => <TableHead key={column}>{t(column)}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((employment) => (
              <TableRow key={employment.id}>
                <TableCell className="whitespace-nowrap">
                  {t("profile.employments.period", { from: day(employment.startedOn), to: day(employment.endedOn) })}
                </TableCell>
                <TableCell>
                  {[employment.jobName, employment.levelName].filter(Boolean).join(" · ")}
                </TableCell>
                <TableCell>{employment.departmentName ?? ""}</TableCell>
                <TableCell>{employment.managerName ?? ""}</TableCell>
                {/* Empty for a reader who may not see why someone left. */}
                <TableCell className="text-tertiary">
                  {employment.terminationReason
                    ? (reasonKey(employment.terminationReason)
                      ? t(reasonKey(employment.terminationReason)!)
                      : employment.terminationReason)
                    : ""}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ProfileSectionCard>
    </section>
  );
};
