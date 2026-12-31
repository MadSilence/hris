"use client";

import { PersonName } from "@/components/ui/PersonName";
import { SampleBadge, useIsDemo } from "@/components/modules/demo";
import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSWRConfig } from "swr";
import type { User } from "@/models/user/User";
import { useUser } from "@/components/hooks/useUser/useUser";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { useShortDates } from "@/lib/date";
import { tenureOf } from "@/components/modules/organization/modules/profile/lib/tenure";
import { useRouter } from "next/navigation";
import { WaitingOnYou } from "@/components/modules/organization/modules/profile/components/WaitingOnYou";
import { Button } from "@/components/desact/button";
import { Calendar03Icon, PencilEdit02Icon, SentIcon, UserMultipleIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useAccess, useCanAccess } from "@/components/auth/useAccess";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { ChangePasswordModal } from "@/components/modules/auth/components/ChangePasswordModal";
import { EmailsSentDialog } from "@/components/modules/organization/modules/profile/components/UserDataHeader/modals/EmailsSentDialog";
import { ManageAccountDialog } from "@/components/modules/organization/modules/profile/components/UserDataHeader/modals/ManageAccountDialog";
import {
  usePersonAbsenceSummary,
} from "@/components/modules/organization/modules/profile/hooks/usePersonAbsenceSummary";
import { useProcessSummary } from "@/components/modules/tasks";
import { accountPillOf, headerActionsOf, isEmploymentEnded, menuStatusOf, nameStatusOf, type ReturnDays } from "./headerStatus";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { useUserPublicHolidays } from "@/components/modules/calendar/hooks/useUserPublicHolidays";
import { expandSpanToDays, nonWorkingDayTest } from "@/components/modules/calendar/lib/dateRange";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { PersonDelegateDialog } from "@/components/modules/organization/modules/profile/components/UserDataHeader/modals/PersonDelegateDialog";
import { InviteUserModal } from "@/components/modules/organization/modules/profile/components/UserDataHeader/modals/InviteUserModal";
import { StartProcessModal } from "@/components/modules/lifecycle/start";
import type { ProcessType } from "@/models/lifecycle";
import {
  EmploymentWindow,
  EndEmploymentWindow,
} from "@/components/modules/organization/modules/profile/components/Employment";
import { UpdateUserAvatarModal } from "@/components/modules/organization/modules/profile/components/UserDataHeader/modals/UpdateUserAvatarModal";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import { useUserScheduledChanges } from "@/components/modules/organization/modules/profile/hooks/useUserScheduledChanges";
import { ScheduledChangesPanel } from "@/components/modules/organization/modules/profile/components/ScheduledChanges";
import { displayName, givenName, initialsOf } from "@/models/user/personName";
import { pronounsBesideName } from "@/models/user/pronouns";
import { TruncatedText } from "@/components/ui/DataTable";
import { AccountPillMark, FactIcon, HeaderFact, LifecycleNote, NameStatusMark, ProfileAvatar } from "./HeaderMarks";
import { CancelInvitationDialog, DeletePersonDialog, SetActiveDialog, SetInactiveDialog } from "./LifecycleDialogs";
import { type HeaderWindow, hasPersonActions, PersonActionsMenu } from "./PersonActionsMenu";
import { useAvatarChange } from "./useAvatarChange";

export type UserDataHeaderProps = {
  userId: string;
  user?: User;
};

export function UserDataHeader({ userId, user: userProp }: UserDataHeaderProps) {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const shortDates = useShortDates();
  const isDemo = useIsDemo();
  const { data: userFetched } = useUser(userId);
  const user = userFetched ?? userProp;
  // The profile's SWR cache is its own (`UserProvider` sets `provider: () => new Map()`), so use this provider's
  // `mutate`, not the global one from "swr".
  const { mutate } = useSWRConfig();

  const { userId: currentUserId, impersonating } = useCurrentUser();
  const router = useRouter();

  /** The window the menu opened; one at a time. */
  const [opened, setOpened] = useState<HeaderWindow | null>(null);
  const [startType, setStartType] = useState<ProcessType | null>(null);
  const close = (which: HeaderWindow) => setOpened((now) => (now === which ? null : now));

  // Above the early return: hooks are counted per render.
  const { access } = useAccess();
  // "Back" and the next leave are read under the board's gate; without it nothing is asked.
  const canSeeCalendar = useCanAccess("PEOPLE.CALENDAR", "VIEW");
  const { data: absences } = usePersonAbsenceSummary(userId, canSeeCalendar);
  // Starts, Last day and "Onboarding · 4 of 12" are for whoever may see the person's processes: the server's answer on this person, and the process lines it reads.
  const seesProcesses = ((userProp ?? userFetched)?.capabilities?.["PEOPLE.LIFECYCLE_PROCESSES"] ?? []).includes("VIEW");
  const { data: processSummaries } = useProcessSummary(userId, seesProcesses);
  // "Back {first working day}" counts as the leave card does: the company's week and the person's holidays,
  // asked only while they are off.
  const { company } = useCompanyData();
  const { data: holidayRows } = useUserPublicHolidays({ userId: absences?.current ? userId : "" });
  const returnDays = React.useMemo<ReturnDays>(
    () => ({
      isNonWorking: nonWorkingDayTest(company?.workingDays),
      holidays: new Set((holidayRows ?? []).flatMap((h) => expandSpanToDays(h.holidayDate, h.endDate))),
    }),
    [company?.workingDays, holidayRows],
  );
  // Java lists only what this reader may act on, so a reader who may only view gets none.
  const { data: scheduledChanges } = useUserScheduledChanges(userId);
  const refreshPerson = useRefreshPerson();

  /**
   * Two refreshes on purpose: this header reads the SWR entry, while the page's server layout still holds the person
   * it was rendered with, which only a server re-render replaces.
   */
  const refreshUser = async (targetUserId: string) => {
    const person = await refreshPerson(targetUserId);
    router.refresh();
    return person;
  };

  const avatar = useAvatarChange(user, refreshUser);

  if (!user) {
    return (
      <div>
        <header className="py-6">
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-6">
            <div className="w-28 h-28 rounded-pill bg-mist shimmer"/>
            <div className="space-y-3">
              <div className="h-7 w-56 bg-mist rounded-tag shimmer"/>
              <div className="h-4 w-72 bg-mist rounded-tag shimmer"/>
            </div>
            <div className="h-9 w-28 bg-mist rounded-control shimmer"/>
          </div>
        </header>
      </div>
    );
  }

  // Identity always arrives; the email may be withheld by field access, so it cannot be the last
  // resort. An unnamed person is a data problem, not a permission one.
  const fullName =
    displayName(user) || user.email || t("profile.header.unnamed");
  const pronouns = pronounsBesideName(tCommon, user.pronouns);
  const isOwnProfile = currentUserId === user.id;
  const menuStatus = menuStatusOf(user);
  const isArchived = menuStatus === "inactive";
  const isInvited = user.accountStatus === "INVITED";
  const firstName = givenName(user) || fullName;
  const may = headerActionsOf(user, { isOwnProfile, impersonating, isDemo, access }, processSummaries);

  // The second fact is the person's team — never the department. Several teams are counted, and named in the tooltip,
  // so the fact keeps its width however many there are.
  const teams = user.teams ?? [];
  const tenure = tenureOf(t, user.hireDate, undefined, isArchived || isEmploymentEnded(user) ? user.terminationDate : null);
  // Before the first day the fact reads "—", with no tooltip; with no start date at all it is not shown.
  const notStartedYet = !tenure && Boolean(user.hireDate);
  const nameStatus = nameStatusOf(user, absences, undefined, returnDays, { seesProcesses, processes: processSummaries ?? [] });
  const accountPill = accountPillOf(user);

  return (
    <div>
      <header className="pb-10">
        {/* One row (the product-wide header): the photo, the name with one status beside it over the job title,
            the facts with their round marks, the account pill and the actions on the right. */}
        <div className="flex items-center gap-6 max-sm:flex-wrap max-sm:gap-y-4">
          {/* Own photo is always editable; someone else's needs profile EDIT. The pencil shows on hover and
              focus only; on a touch screen, which has no hover, it stays as a small badge in the corner. */}
          {!may.changePhoto ? <ProfileAvatar url={avatar.url} fullName={fullName} /> : (
            <button
              type="button"
              aria-label={t("profile.header.changePhoto")}
              disabled={avatar.isBusy}
              onClick={avatar.open}
              className="group relative shrink-0 rounded-pill"
            >
              <ProfileAvatar url={avatar.url} fullName={fullName} />
              <span
                aria-hidden
                className={[
                  "absolute inset-0 grid place-items-center rounded-pill bg-inverse/35 text-on-inverse opacity-0",
                  "transition-opacity duration-(--duration-hover) group-hover:opacity-100 group-focus-visible:opacity-100",
                  "pointer-coarse:inset-auto pointer-coarse:-right-0.5 pointer-coarse:-bottom-0.5 pointer-coarse:size-[18px]",
                  "pointer-coarse:border pointer-coarse:border-divider pointer-coarse:bg-card pointer-coarse:text-tertiary pointer-coarse:opacity-100",
                ].join(" ")}
              >
                <Icon icon={PencilEdit02Icon} size="sm" className="pointer-coarse:size-[11px]" />
              </span>
            </button>
          )}

          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-12 gap-y-3 @max-[1240px]/page:gap-x-8 @max-[1000px]/page:flex-nowrap @max-[1000px]/page:gap-x-8 max-sm:order-last max-sm:basis-full max-sm:flex-col max-sm:items-start">
            {/* On a narrow page the name takes what is left and is the one to cut; the folded facts keep their width. */}
            <div className="min-w-0 @max-[1000px]/page:flex-1">
              {/* The marks may go under the name there: the 96 avatar sets the height, so the header does not grow. */}
              <div className="flex min-w-0 items-center gap-3.5 @max-[1000px]/page:flex-wrap @max-[1000px]/page:gap-y-1">
                <div className="flex min-w-0 items-baseline gap-2">
                  <h1 className={cn("min-w-0 font-heading text-profile-name", isArchived ? "text-secondary" : "text-primary")}>
                    <TruncatedText text={fullName} className="block" />
                  </h1>
                  {pronouns && <span className="flex-none text-profile-job text-tertiary">{pronouns}</span>}
                </div>
                {/* Sample is said only in a demo (a person added by hand is real). */}
                {isDemo && user.isSample && <SampleBadge />}
                {nameStatus && <NameStatusMark status={nameStatus} userId={user.id} />}
              </div>
              {user.jobName && <p className="mt-2 truncate text-profile-job text-secondary">{user.jobName}</p>}
            </div>

            {/* On a narrow page the facts fold into a short list, so the header keeps one line and its height. */}
            <div className="flex min-w-0 items-center gap-12 @max-[1240px]/page:gap-8 @max-[1000px]/page:max-w-[45%] @max-[1000px]/page:flex-none @max-[1000px]/page:flex-col @max-[1000px]/page:items-start @max-[1000px]/page:gap-1.5 max-sm:max-w-full!">
              {user.manager && (
                <HeaderFact
                  label={t("profile.header.manager")}
                  mark={
                    <Avatar className="size-9">
                      {user.manager.avatarUrl ? <AvatarImage src={user.manager.avatarUrl} alt={user.manager.name} /> : null}
                      <AvatarFallback name={user.manager.name} className="text-hint font-semibold">
                        {initialsOf(user.manager.name)}
                      </AvatarFallback>
                    </Avatar>
                  }
                >
                  <PersonName
                    id={user.manager.id}
                    name={user.manager.name}
                    className="inline-block max-w-full truncate align-top text-primary"
                  />
                </HeaderFact>
              )}
              {teams.length === 1 && (
                <HeaderFact label={t("profile.header.teams", { count: 1 })} mark={<FactIcon icon={UserMultipleIcon} />}>
                  {teams[0].name}
                </HeaderFact>
              )}
              {teams.length > 1 && (
                <HeaderFact label={t("profile.header.teams", { count: teams.length })} mark={<FactIcon icon={UserMultipleIcon} />}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span tabIndex={0} className="inline-block max-w-full truncate align-top cursor-default outline-none">
                        {t("profile.header.teamsCount", { count: teams.length })}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <ul className="flex flex-col">
                        {teams.map((team) => <li key={team.id}>{team.name}</li>)}
                      </ul>
                    </TooltipContent>
                  </Tooltip>
                </HeaderFact>
              )}
              {tenure && (
                <HeaderFact label={t(isArchived ? "profile.header.wasWithUs" : "profile.header.withUs")} mark={<FactIcon icon={Calendar03Icon} />}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span tabIndex={0} className="inline-block max-w-full truncate align-top cursor-default outline-none" suppressHydrationWarning>{tenure}</span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {t("profile.header.since", { date: shortDates.date(user.hireDate) })}
                    </TooltipContent>
                  </Tooltip>
                </HeaderFact>
              )}
              {notStartedYet && (
                <HeaderFact label={t("profile.header.withUs")} mark={<FactIcon icon={Calendar03Icon} />}>—</HeaderFact>
              )}
            </div>
          </div>

          {/*
            The account pill, then the actions — only those with something behind them (Share and "Set a reminder" were
            stubs, removed on purpose). No Edit: editing stays per tab.
          */}
          <div className="flex shrink-0 items-center gap-6 max-sm:ml-auto lg:ml-8">
            {accountPill && <AccountPillMark pill={accountPill} />}

            <div className="flex items-center gap-2">
              {/* The main button while the person has no account. */}
              {may.invite && (
                <Button type="button" className="gap-1.5" onClick={() => setOpened("invite")}>
                  <Icon icon={SentIcon} size="sm" />
                  {isInvited ? t("profile.header.resendInvitation") : t("profile.header.invite")}
                </Button>
              )}

              {/*
                Two rights meet in this menu: MANAGE for the record, BLOCK for sign-in. Somebody holding
                only BLOCK — a security officer, say — still gets the menu, with View in org chart and Manage account.
              */}
              {hasPersonActions(may, menuStatus) && (
                <PersonActionsMenu
                  user={user}
                  firstName={firstName}
                  may={may}
                  menuStatus={menuStatus}
                  onOpenAction={setOpened}
                  onStartAction={setStartType}
                />
              )}
            </div>
          </div>
        </div>

        <LifecycleNote user={user} startsShown={nameStatus?.kind === "starts"} />

        <div className="mt-2 -ml-2 empty:hidden">
          <ScheduledChangesPanel
            userId={user.id}
            changes={scheduledChanges ?? []}
            onChangedAction={() => router.refresh()}
          />
        </div>

        {/* What the reader has to do about this person. Never on your own profile: nothing waits on you there. */}
        {!isOwnProfile && (
          // Closer to the tabs than to the header above: the strip reads as part of the profile.
          <div className="mt-6 -mb-7 empty:hidden">
            <WaitingOnYou userId={user.id} firstName={givenName(user) || fullName} />
          </div>
        )}
      </header>

      <UpdateUserAvatarModal
        isOpen={avatar.isOpen}
        isLoading={avatar.isBusy}
        fullName={fullName}
        avatarUrl={avatar.url}
        errorMessage={avatar.error}
        onConfirmAction={avatar.change}
        onRequestCloseAction={avatar.close}
      />

      {may.manageAccount && (
        <ManageAccountDialog
          open={opened === "account"}
          onCloseAction={() => close("account")}
          user={user}
          fullName={fullName}
          onChangedAction={() => refreshUser(user.id)}
        />
      )}

      {may.seeEmails && (
        <EmailsSentDialog
          open={opened === "emails"}
          onCloseAction={() => close("emails")}
          userId={user.id}
          fullName={fullName}
          firstName={firstName}
          email={user.email ?? null}
        />
      )}

      {may.chooseDelegate && (
        <PersonDelegateDialog
          open={opened === "delegate"}
          userId={user.id}
          firstName={firstName}
          onCloseAction={() => close("delegate")}
        />
      )}

      <ChangePasswordModal
        open={opened === "password"}
        onCloseAction={() => close("password")}
      />

      <StartProcessModal
        open={startType !== null}
        type={startType ?? "ONBOARDING"}
        userId={user.id}
        onCloseAction={() => setStartType(null)}
      />

      <InviteUserModal
        open={opened === "invite"}
        userId={user.id}
        fullName={fullName}
        firstName={firstName}
        pronouns={user.pronouns}
        email={user.email ?? null}
        isResend={isInvited}
        onCloseAction={() => close("invite")}
        onInvitedAction={async (state) => {
          // The answer already says where the invitation stands: write it into the cache at once, then refetch the
          // person and the scheduled changes the invite is one of — as termination does.
          if (state) {
            await mutate<User>(
              `/api/users/${user.id}`,
              (current) => current && {
                ...current,
                accountStatus: state.accountStatus,
                inviteSentAt: state.inviteSentAt,
                inviteScheduledFor: state.scheduledFor,
              },
              { revalidate: false },
            );
          }
          await refreshUser(user.id);
        }}
      />

      {may.rehire && opened === "rehire" && (
        <EmploymentWindow
          open
          mode="rehire"
          user={user}
          firstName={firstName}
          onCloseAction={() => close("rehire")}
        />
      )}

      <EndEmploymentWindow
        open={opened === "terminate"}
        user={user}
        firstName={firstName}
        onCloseAction={() => close("terminate")}
      />

      <SetInactiveDialog user={user} firstName={firstName} open={opened === "inactive"} onCloseAction={() => close("inactive")} />
      <SetActiveDialog
        user={user}
        firstName={firstName}
        open={opened === "active"}
        onCloseAction={() => close("active")}
        refreshAction={refreshUser}
      />
      <CancelInvitationDialog
        user={user}
        firstName={firstName}
        open={opened === "cancelInvite"}
        onCloseAction={() => close("cancelInvite")}
        refreshAction={refreshUser}
      />
      <DeletePersonDialog
        user={user}
        firstName={firstName}
        fullName={fullName}
        open={opened === "delete"}
        onCloseAction={() => close("delete")}
      />
    </div>
  );
}
