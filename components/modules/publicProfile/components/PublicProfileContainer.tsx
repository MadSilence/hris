"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useSWRConfig } from "swr";
import { useQueryClient } from "@tanstack/react-query";
import { Globe02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Switch } from "@/components/desact/switch";
import { Textarea } from "@/components/desact/textarea";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useUserSettings } from "@/components/modules/firstRun/hooks";
import { FloatingSaveBar } from "@/components/ui/FloatingSaveBar";
import { EditPill } from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/components/EditPills";
import { useProfileEditGuard } from "@/components/modules/organization/modules/profile/context/ProfileEditGuard";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import type { ActionResult } from "@/lib/errors/withActionError";
import { PronounsField } from "@/components/ui/PronounsField";
import type { PublicProfilePart } from "@/models/publicProfile";
import { deleteNameRecordingAction, updatePublicProfileAction, uploadNameRecordingAction } from "../actions";
import { publicProfileQueryKeys, usePublicProfile, useSkillsFieldId } from "../hooks";
import {
  changedParts,
  draftOf,
  isLink,
  normalizeLink,
  normalizeLinkedin,
  recordingSrc,
  updateOf,
  type PublicProfileDraft,
} from "../lib";
import { CityPicker, LanguagesEditor, LinksEditor, NameRecordingField, SkillPicker } from "./edit";
import {
  AddLink,
  BusinessCard,
  ColumnHeading,
  DateItem,
  DatesColumn,
  GoodAtColumn,
  LocalTime,
  ProfileColumn,
  ProfileColumnsRow,
  ProfileStage,
  PublicProfileSkeleton,
  SpeaksColumn,
  WorksWithColumn,
  type NameSound,
} from "./view";

/** About is a line or two a colleague reads at a glance; the server refuses more. */
export const ABOUT_MAX = 160;

type FocusPart = "about" | "skills" | "languages";

const fieldLabel = "text-label text-secondary";

/**
 * Profile › Public profile: the card on its stage, About and the person's clock, and the four columns; Edit turns the
 * same page into fields, with the card as a live preview. One draft for the whole tab, saved with one Save.
 */
export const PublicProfileContainer: React.FC<{ userId: string }> = ({ userId }) => {
  const t = useTranslations("publicProfile");
  const tOrg = useTranslations("organization");
  const tCommon = useTranslations("common");
  const query = usePublicProfile(userId);
  const profile = query.data;
  const queryClient = useQueryClient();
  const { mutate } = useSWRConfig();
  const { userId: currentUserId } = useCurrentUser();
  const company = useCompanyData().company?.name ?? null;
  const settings = useUserSettings();
  const light = settings.data?.homeHeader === "LIGHT";
  const skillsFieldId = useSkillsFieldId();
  const { setDirty: setGuardDirty } = useProfileEditGuard();

  const [draft, setDraft] = React.useState<PublicProfileDraft | null>(null);
  const [initial, setInitial] = React.useState<PublicProfileDraft | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [triedSave, setTriedSave] = React.useState(false);
  /** The link the server refused: LinkedIn, or one of the other links by its row's key. */
  const [serverLinkError, setServerLinkError] = React.useState<{ linkedin: true } | { row: string } | null>(null);
  const [focusPart, setFocusPart] = React.useState<FocusPart | null>(null);
  const [isAskingDiscard, setIsAskingDiscard] = React.useState(false);
  const [newSoundUrl, setNewSoundUrl] = React.useState<string | null>(null);

  const isEditing = draft !== null && initial !== null;
  const changes = React.useMemo<PublicProfilePart[]>(
    () => (draft && initial ? changedParts(draft, initial) : []),
    [draft, initial],
  );
  const changeCount = changes.length;

  // A fresh recording plays from the browser until it is saved.
  React.useEffect(() => {
    if (draft?.recording.kind !== "new") {
      setNewSoundUrl(null);
      return;
    }
    const url = URL.createObjectURL(draft.recording.blob);
    setNewSoundUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [draft?.recording]);

  const saveRef = React.useRef<() => Promise<boolean>>(async () => true);
  React.useEffect(() => {
    setGuardDirty(changeCount > 0, () => saveRef.current());
    return () => setGuardDirty(false);
  }, [changeCount, setGuardDirty]);

  React.useEffect(() => {
    if (changeCount === 0) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [changeCount]);

  const editable = React.useMemo(() => new Set(profile?.editable ?? []), [profile?.editable]);
  const mayEdit = !!profile && !profile.inactive && editable.size > 0;
  const isSelf = currentUserId === userId;

  const startEditing = (focus: FocusPart | null = null) => {
    if (!profile) return;
    const loaded = draftOf(profile);
    setInitial(loaded);
    setDraft(loaded);
    setTriedSave(false);
    setServerLinkError(null);
    setSaveError(null);
    setFocusPart(focus);
  };

  const leaveEditing = () => {
    setDraft(null);
    setInitial(null);
    setSaveError(null);
    setTriedSave(false);
    setServerLinkError(null);
    setFocusPart(null);
  };

  const patch = (next: Partial<PublicProfileDraft>) => {
    setDraft((d) => (d ? { ...d, ...next } : d));
    setSaveError(null);
  };

  const linkedinBad = !!draft && !!draft.linkedin.trim() && !isLink(normalizeLinkedin(draft.linkedin));
  const badLinks = draft ? draft.links.filter((r) => r.value.trim() && !isLink(normalizeLink(r.value))).map((r) => r.key) : [];

  const save = async (): Promise<boolean> => {
    if (!draft || !initial) return true;
    setTriedSave(true);
    setServerLinkError(null);
    if (linkedinBad || badLinks.length > 0) return false;

    setIsSaving(true);
    setSaveError(null);
    const fail = (result: ActionResult<unknown>) => {
      const field = result.fieldErrors ? Object.keys(result.fieldErrors)[0] : undefined;
      if (result.code === "PP00008" && field === "linkedin") {
        setServerLinkError({ linkedin: true });
        return false;
      }
      // The server counts the links it was sent — the filled rows, in order — and names the one it refused.
      const refused = result.code === "PP00008" ? /^links\[(\d+)]$/.exec(field ?? "") : null;
      const row = refused ? draft.links.filter((r) => normalizeLink(r.value))[Number(refused[1])] : undefined;
      if (row) {
        setServerLinkError({ row: row.key });
        return false;
      }
      // The pill says it, beside Save, and the draft stays to be fixed.
      setSaveError(result.errorMessage ?? null);
      return false;
    };

    const reread = () => queryClient.invalidateQueries({ queryKey: publicProfileQueryKeys.person(userId) });
    try {
      if (changes.includes("nameRecording")) {
        const recording = draft.recording;
        const result =
          recording.kind === "new"
            ? await uploadNameRecordingAction({
                userId,
                file: new File([recording.blob], "name", { type: recording.contentType }),
                durationMs: recording.durationMs,
              })
            : await deleteNameRecordingAction({ userId });
        if (result.status !== ActionStatus.SUCCESS) return fail(result);
        // The recording is saved whatever becomes of the rest: a second Save must not send it again.
        await reread();
        const saved: Partial<PublicProfileDraft> = { recording: { kind: recording.kind === "new" ? "kept" : "none" } };
        setDraft((d) => (d ? { ...d, ...saved } : d));
        setInitial((i) => (i ? { ...i, ...saved } : i));
      }

      const update = updateOf(draft, initial);
      if (Object.keys(update).length > 0) {
        const result = await updatePublicProfileAction({ userId, update });
        if (result.status !== ActionStatus.SUCCESS) return fail(result);
        await reread();
      }
      // The header shows the pronouns and the place too.
      void mutate(`/api/users/${userId}`);
      leaveEditing();
      showSuccess(tOrg("profile.record.saved"));
      return true;
    } catch {
      // The call itself never came back: offline, or the app was updated under this page.
      setSaveError(fallbackErrorMessage());
      return false;
    } finally {
      setIsSaving(false);
    }
  };
  saveRef.current = save;

  const onCancel = () => {
    if (changeCount > 0) setIsAskingDiscard(true);
    else leaveEditing();
  };

  // A failed re-read keeps the page, and the edit on it, as they were.
  if (query.isError && !profile) {
    return (
      <ErrorState
        error={query.error}
        title={t("page.loadFailed")}
        message={t("page.loadFailedText")}
        onRetry={() => void query.refetch()}
      />
    );
  }
  if (!profile) {
    return <PublicProfileSkeleton />;
  }

  const inactive = !!profile.inactive;
  const name = profile.displayName || [profile.firstName, profile.lastName].filter(Boolean).join(" ");

  // The card reads the draft while editing: it is the preview of what Save will show.
  const pronouns = draft ? draft.pronouns : profile.pronouns;
  const linkedin = draft ? normalizeLinkedin(draft.linkedin) : profile.linkedin;
  const links = draft ? draft.links.map((r) => r.value.trim()).filter(Boolean) : (profile.links ?? []);
  const sound: NameSound | null = draft
    ? draft.recording.kind === "new" && newSoundUrl
      ? { src: newSoundUrl, durationMs: draft.recording.durationMs }
      : draft.recording.kind === "kept" && profile.nameRecording
        ? { src: recordingSrc(userId, query.dataUpdatedAt), durationMs: profile.nameRecording.durationMs }
        : null
    : profile.nameRecording
      ? { src: recordingSrc(userId, query.dataUpdatedAt), durationMs: profile.nameRecording.durationMs }
      : null;

  const card = (
    <BusinessCard
      name={name}
      pronouns={pronouns}
      jobTitle={profile.jobTitle}
      teams={(profile.teams ?? []).map((team) => team.name)}
      email={profile.workEmail}
      phone={profile.phone}
      linkedin={linkedin}
      links={links}
      sound={sound}
      light={light}
    />
  );

  const place =
    profile.basedIn?.nomad ? (
      <DateItem icon={Globe02Icon} value={t("time.nomad")} sub={t("time.noFixedPlace")} large />
    ) : profile.basedIn?.city && profile.timeZone ? (
      <LocalTime
        city={profile.basedIn.city}
        timeZone={profile.timeZone}
        minutesAheadOfReader={profile.minutesAheadOfReader}
        workingHours={inactive ? null : profile.workingHours}
      />
    ) : null;

  const ownEmpty = isSelf && mayEdit;

  const viewRight = (
    <div className="flex flex-1 flex-col justify-center gap-10">
      {profile.about ? (
        <p className="font-heading text-profile-about text-primary [overflow-wrap:anywhere]">{profile.about}</p>
      ) : ownEmpty && editable.has("about") ? (
        <div className="flex flex-col items-start gap-5">
          <p className="font-heading text-profile-about text-tertiary">{t("page.emptyAbout")}</p>
          <Button type="button" onClick={() => startEditing("about")}>
            {t("page.fillIn")}
          </Button>
        </div>
      ) : null}
      {place}
    </div>
  );

  const editRight = draft && (
    <div className="record-fields flex flex-col gap-5">
      {editable.has("about") && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between">
            <label htmlFor="pp-about" className={fieldLabel}>
              {t("edit.about")}
            </label>
            <span className="text-label font-normal text-tertiary">
              {t("edit.aboutCount", { count: draft.about.length, max: ABOUT_MAX })}
            </span>
          </div>
          <Textarea
            id="pp-about"
            autoFocus={focusPart === "about"}
            value={draft.about}
            maxLength={ABOUT_MAX}
            rows={3}
            onChange={(e) => patch({ about: e.target.value.slice(0, ABOUT_MAX) })}
            className="min-h-24 resize-none"
          />
        </div>
      )}
      <div className="grid grid-cols-[168px_183px_minmax(0,229px)] items-start gap-4 @max-[1320px]/page:grid-cols-2">
        {editable.has("pronouns") && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pp-pronouns" className={fieldLabel}>
              {t("edit.pronouns")}
            </label>
            <PronounsField id="pp-pronouns" value={draft.pronouns} onChange={(pronouns) => patch({ pronouns })} />
          </div>
        )}
        {editable.has("basedIn") && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pp-based-in" className={fieldLabel}>
              {t("edit.basedIn")}
            </label>
            <CityPicker id="pp-based-in" value={draft.basedIn} onChange={(basedIn) => patch({ basedIn })} />
          </div>
        )}
        {editable.has("nameRecording") && (
          <div className="flex flex-col gap-1.5 @max-[1320px]/page:col-span-2">
            <span className={fieldLabel}>{t("edit.nameRecording")}</span>
            <NameRecordingField
              sound={sound}
              onRecorded={(r) => patch({ recording: { kind: "new", ...r } })}
              onRemove={() => patch({ recording: { kind: "none" } })}
            />
          </div>
        )}
      </div>
      {(editable.has("linkedin") || editable.has("links")) && (
        <div className="flex flex-col gap-1.5">
          <span className={fieldLabel}>{t("edit.links")}</span>
          <LinksEditor
            linkedin={draft.linkedin}
            links={draft.links}
            onLinkedinChange={(value) => {
              setServerLinkError(null);
              patch({ linkedin: value });
            }}
            onLinksChange={(value) => {
              setServerLinkError(null);
              patch({ links: value });
            }}
            linkedinError={(triedSave && linkedinBad) || (!!serverLinkError && "linkedin" in serverLinkError)}
            badLinks={[...(triedSave ? badLinks : []), ...(serverLinkError && "row" in serverLinkError ? [serverLinkError.row] : [])]}
          />
        </div>
      )}
    </div>
  );

  const worksWith = !inactive && (profile.worksWith?.length ?? 0) > 0 ? profile.worksWith! : null;
  const skills = profile.skills ?? [];
  const languages = profile.languages ?? [];
  const showBirthday = !!profile.birthday;
  const showDates = showBirthday || !!profile.hireDate;

  const goodAt = draft && editable.has("skills") ? (
    <SkillPicker
      id="pp-skills"
      value={draft.skills}
      onChange={(value) => patch({ skills: value })}
      canAddSkills={profile.canAddSkills}
    />
  ) : skills.length > 0 ? (
    <GoodAtColumn skills={skills} skillsFieldId={skillsFieldId} />
  ) : ownEmpty && editable.has("skills") ? (
    <AddLink onClick={() => startEditing("skills")}>{t("page.addSkills")}</AddLink>
  ) : null;

  const speaks = draft && editable.has("languages") ? (
    <LanguagesEditor value={draft.languages} onChange={(value) => patch({ languages: value })} />
  ) : languages.length > 0 ? (
    <SpeaksColumn languages={languages} />
  ) : ownEmpty && editable.has("languages") ? (
    <AddLink onClick={() => startEditing("languages")}>{t("page.addLanguages")}</AddLink>
  ) : null;

  const birthdaySwitch =
    draft && isSelf && editable.has("showBirthday") ? (
      <label className="flex items-center gap-2 pl-[52px] text-label font-normal text-secondary">
        <Switch checked={draft.showBirthday} onCheckedChange={(on) => patch({ showBirthday: on })} />
        {t("dates.showOnProfile")}
      </label>
    ) : null;

  return (
    <div className="relative flex flex-1 flex-col">
      <div className="relative flex-1" inert={isSaving}>
        <div className="pt-2 pb-28">
          <ProfileStage card={card} right={draft ? editRight : viewRight} />
          <ProfileColumnsRow editing={!!draft}>
            {worksWith && (
              <ProfileColumn weight={draft ? "work" : "narrow"}>
                <ColumnHeading>{t("page.worksWith")}</ColumnHeading>
                <WorksWithColumn teams={worksWith} />
              </ProfileColumn>
            )}
            {goodAt && (
              <ProfileColumn weight={draft ? "skills" : "wide"}>
                <ColumnHeading>{t("page.goodAt")}</ColumnHeading>
                <FocusOnMount active={focusPart === "skills"} selector="#pp-skills">
                  {goodAt}
                </FocusOnMount>
              </ProfileColumn>
            )}
            {speaks && (
              <ProfileColumn weight={draft ? "languages" : "speaks"}>
                <ColumnHeading>{t("page.speaks")}</ColumnHeading>
                <FocusOnMount active={focusPart === "languages"} selector="button">
                  {speaks}
                </FocusOnMount>
              </ProfileColumn>
            )}
            {showDates && (
              <ProfileColumn weight="narrow">
                <ColumnHeading>{t("page.dates")}</ColumnHeading>
                <DatesColumn
                  birthday={profile.birthday}
                  hireDate={profile.hireDate}
                  terminationDate={profile.terminationDate}
                  inactive={inactive}
                  company={company}
                  birthdaySlot={birthdaySwitch}
                />
              </ProfileColumn>
            )}
          </ProfileColumnsRow>
        </div>
      </div>

      {mayEdit &&
        (isEditing ? (
          <FloatingSaveBar
            changeCount={changeCount}
            isSaving={isSaving}
            error={saveError}
            onCancel={onCancel}
            onSave={() => void save()}
            label={t("page.editing")}
          />
        ) : (
          <EditPill onClick={() => startEditing()} />
        ))}

      <ConfirmCancelModal
        isOpen={isAskingDiscard}
        title={tOrg("profile.record.discardTitle", { count: changeCount })}
        description={tOrg("profile.record.discardText", { count: changeCount })}
        cancelText={tCommon("actions.keepEditing")}
        confirmText={tCommon("actions.discard")}
        onCancelAction={() => setIsAskingDiscard(false)}
        onConfirmAction={() => {
          setIsAskingDiscard(false);
          leaveEditing();
        }}
      />
    </div>
  );
};

/** Puts the caret in the part an "Add …" asked for, once Edit has drawn it. */
const FocusOnMount: React.FC<{ active: boolean; selector: string; children: React.ReactNode }> = ({
  active,
  selector,
  children,
}) => {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (active) ref.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [active, selector]);
  return <div ref={ref}>{children}</div>;
};

