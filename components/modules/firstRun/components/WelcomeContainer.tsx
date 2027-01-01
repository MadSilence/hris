"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Clock01Icon, Globe02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { NodRing } from "@/components/desact/nod";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { answered } from "@/lib/errors/answered";
import { AuthBack } from "@/components/modules/auth/layout";
import { completeWelcomeAction } from "@/components/modules/firstRun/actions";
import { useClock, useWideScreen } from "@/components/modules/firstRun/hooks";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { useOwnPhoto } from "@/components/modules/firstRun/photo";
import { languagesOfRecords } from "@/components/modules/languages";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { LANGUAGE_NAMES, toLanguage } from "@/i18n/locales";
import { APP_HOME } from "@/lib/companyAddress";
import { useDisplayLanguage, useShortDates, useTimeFormatter } from "@/lib/date";
import { showActionError } from "@/lib/errors/errorToast";
import { PHOTO_TYPES } from "@/lib/photoFile";
import { currentZoneName, timeZoneCity } from "@/lib/timeZones";
import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel } from "@/models/attribute/managedCatalogs";
import { displayName, givenName } from "@/models/user/personName";
import { WelcomeFrame, type FirstRunCompany } from "./FirstRunPieces";
import { LanguagesYouSpeak } from "./LanguagesYouSpeak";
import { attributeKey } from "@/models/attribute";
import { PhotoStep } from "./PhotoStep";
import { TimeLanguageWindow } from "./TimeLanguageWindow";
import { useOwnFields, type OwnList } from "./useOwnFields";
import { PhotoRing, WelcomeCard, type CardRow } from "./WelcomeCard";

type Step = "hello" | "photo" | "about" | "done";
type Asked = "name" | "languages";

const NAME = "sys:preferred_name";
const BIRTHDAY = "sys:date_of_birth";

/** Of the person's own fields the welcome asks two; the rest, the birthday among them, wait in *Finish your profile*. */
const askedHere = (list: OwnList): OwnList => ({
  selfDescribed: list.selfDescribed.filter((field) => field === NAME),
  attributes: list.attributes.filter((attribute) => attribute.systemKey === "LANGUAGES"),
});

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const accent = { em: (chunks: React.ReactNode) => <em>{chunks}</em> };

/**
 * The first minutes of an invited person: a greeting, the photo, a few details, and their card. Every answer may stay
 * empty. The welcome is over when the last step opens, so closing the tab there does not bring it back.
 */
export const WelcomeContainer: React.FC<{ company: FirstRunCompany }> = ({ company }) => {
  const t = useTranslations("firstRun");
  const tAccess = useTranslations("access");
  const router = useRouter();
  const { userId } = useCurrentUser();
  const own = useOwnFields({ pick: askedHere });
  const { welcome, refresh } = own;
  const settings = useUserSettings();
  const wide = useWideScreen();
  const language = useDisplayLanguage();
  const dates = useShortDates();
  const time = useTimeFormatter();
  const now = useClock();
  const id = React.useId();

  const [step, setStep] = React.useState<Step>("hello");
  const [busy, setBusy] = React.useState(false);
  const [asked, setAsked] = React.useState<Asked | null>(null);
  const [changing, setChanging] = React.useState(false);
  /** The zone picked here; null for the company's own. */
  const [pickedZone, setPickedZone] = React.useState<string | null | undefined>(undefined);
  const completed = React.useRef(false);
  const picker = React.useRef<HTMLInputElement>(null);
  const title = React.useRef<HTMLHeadingElement>(null);

  const photo = useOwnPhoto({
    userId: userId ?? "",
    avatarUrl: welcome.data && (welcome.data.avatarUrl ?? null),
    shrink: !wide,
    onRefreshAction: refresh,
  });

  // A new step is read from its heading, and a keyboard goes on from there.
  React.useEffect(() => {
    if (step !== "hello") title.current?.focus();
  }, [step]);

  // One failed reading of a person already on screen — the photo's step reads every few seconds — is not an error page.
  if (welcome.error && !welcome.data) return <ErrorState error={welcome.error} />;

  // Nothing is drawn until the answer is here: a greeting with no name, rewritten a moment later, is a guess.
  if (!welcome.data || !own.ready || settings.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <NodRing size="md" label="" className="text-tertiary" />
      </div>
    );
  }

  const person = welcome.data;
  const order: Step[] = ["hello", "photo", ...(own.isEmpty ? [] : ["about" as const]), "done"];

  /** Opens a step; the last one only once the server knows the welcome is over. */
  const open = async (next: Step) => {
    if (next === "done" && !completed.current) {
      setBusy(true);
      const res = await answered(completeWelcomeAction());
      setBusy(false);
      if (res.status !== ActionStatus.SUCCESS) return showActionError(res);
      completed.current = true;
    }
    setAsked(null);
    setStep(next);
  };
  const forward = () => void open(order[order.indexOf(step) + 1]);
  const back = () => void open(order[order.indexOf(step) - 1]);

  const saveAbout = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const saved = await own.save(userId);
    if (saved.outcome === "saved") await refresh();
    setBusy(false);
    if (saved.outcome === "failed") showActionError(saved.result);
    else if (saved.outcome !== "refused") forward();
  };

  const asksName = own.selfDescribed.includes(NAME);
  const languages = own.attributes[0];
  const languagesKey = languages ? attributeKey(languages.id) : null;

  const preferredName = asksName ? text(own.values[NAME]) : text(person.preferredName);
  const names = { firstName: person.firstName, lastName: person.lastName, preferredName };
  const fullName = displayName(names) || givenName(names);
  const birthday = text(person.values[BIRTHDAY]).slice(0, 10);

  const zone =
    (pickedZone === undefined ? settings.data?.timeZone : pickedZone ?? settings.data?.companyTimeZone) ||
    currentZoneName(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const clock = time(now, { timeZone: zone });
  const city = timeZoneCity(zone);
  const chosenLanguage = toLanguage(settings.data?.language) ?? toLanguage(settings.data?.companyLanguage);

  const allRows: (CardRow | null)[] = [
    asksName ? { key: "name", label: t("welcome.card.goesBy"), value: preferredName } : null,
    languagesKey
      ? {
          key: "languages",
          label: t("welcome.card.languages"),
          value: languagesOfRecords(own.values[languagesKey])
            .map((one) => catalogLabel(AttributeType.LANGUAGE, one.language, language))
            .join(", "),
        }
      : null,
    // Not asked here, so there is no empty row waiting for it.
    birthday ? { key: "birthday", label: t("welcome.card.birthday"), value: dates.long(birthday, { hideYear: true }) } : null,
    { key: "time", label: t("welcome.card.localTime"), value: t("welcome.card.localTimeValue", { time: clock, city }) },
  ];
  const rows = allRows.filter((row): row is CardRow => row !== null && (step !== "done" || Boolean(row.value)));

  if (step === "hello") {
    const firstName = givenName(person);
    return (
      <WelcomeFrame company={company} layout="intro">
        <h1 className="fr-greeting">
          {firstName ? t("welcome.hi", { name: firstName }) : t("welcome.hiNoName")}
          <span>{t("welcome.glad")}</span>
        </h1>
        <p className="fr-intro-lead">{t("welcome.lead")}</p>
        <Button type="button" className="fr-button fr-intro-start" onClick={forward}>{t("welcome.start")}</Button>
      </WelcomeFrame>
    );
  }

  const choosePhoto = () => picker.current?.click();
  const heading = (words: React.ReactNode, lead: string) => (
    <header className="fr-step-head">
      <h1 ref={title} tabIndex={-1} className="fr-title">{words}</h1>
      <p className="fr-lead">{lead}</p>
    </header>
  );

  return (
    <WelcomeFrame company={company} layout="steps" back={<AuthBack onClick={back} />} wave={step === "done"}>
      <div className="fr-steps" data-step={step}>
        {step === "photo" &&
          (photo.isIn
            ? heading(t.rich("photo.inTitle", accent), photo.cameFromPhone && wide ? t("photo.fromPhone") : t("photo.changeAnyTime"))
            : heading(t.rich("photo.title", accent), t("photo.lead")))}
        {step === "about" && heading(t.rich("welcome.about.title", accent), t("welcome.about.lead"))}
        {step === "done" &&
          heading(
            <>
              {preferredName || person.firstName
                ? t("welcome.done.title", { name: givenName(names) })
                : t("welcome.done.titleNoName")}
              <em>{t("welcome.done.seeYou")}</em>
            </>,
            t("welcome.done.lead"),
          )}

        <WelcomeCard
          ring={
            <PhotoRing
              photoUrl={step === "photo" && !photo.isIn ? null : person.avatarUrl}
              name={fullName}
              initials={step !== "photo"}
              busy={photo.sending}
              label={step === "photo" ? (photo.problem && !wide ? t("photo.tryAgain") : t("photo.choose")) : undefined}
              onChoose={step === "photo" ? choosePhoto : undefined}
            />
          }
          name={fullName}
          job={[person.jobName, person.department].filter(Boolean).join(" · ")}
          rows={rows}
          lit={asked}
        />

        <div className="fr-step-body">
          {step === "photo" && (
            <PhotoStep
              photo={photo}
              wide={wide}
              busy={busy}
              onChooseAction={choosePhoto}
              onRefreshAction={refresh}
              onNextAction={forward}
            />
          )}

          {step === "about" && (
            <form className="fr-form" onSubmit={saveAbout}>
              {asksName && (
                <div className="fr-field-row" onFocus={() => setAsked("name")} onBlur={() => setAsked(null)}>
                  <label htmlFor={`${id}-name`}>{tAccess("systemFields.preferredName")}</label>
                  <Input
                    id={`${id}-name`}
                    className="fr-field"
                    maxLength={100}
                    autoComplete="off"
                    aria-describedby={`${id}-name-hint`}
                    value={typeof own.values[NAME] === "string" ? own.values[NAME] : ""}
                    onChange={(e) => own.setValue(NAME, e.target.value)}
                  />
                  <FieldError>{own.refusalOf(NAME)}</FieldError>
                  <p id={`${id}-name-hint`} className="fr-hint">{t("welcome.about.nameHint")}</p>
                </div>
              )}
              {languagesKey && (
                <div className="fr-field-row" onFocus={() => setAsked("languages")} onBlur={() => setAsked(null)}>
                  <label htmlFor={`${id}-languages`}>{t("welcome.about.languages")}</label>
                  <LanguagesYouSpeak
                    id={`${id}-languages`}
                    value={own.values[languagesKey]}
                    onChange={(records) => own.setValue(languagesKey, records)}
                  />
                  <FieldError>{own.refusalOf(languagesKey)}</FieldError>
                </div>
              )}
              <p className="fr-quiet">
                <span><Icon icon={Clock01Icon} />{t("welcome.about.timeIn", { time: clock, city })}</span>
                {chosenLanguage && (
                  <span><Icon icon={Globe02Icon} />{t("welcome.about.noddoIn", { language: LANGUAGE_NAMES[chosenLanguage] })}</span>
                )}
                <button type="button" onClick={() => setChanging(true)}>{t("welcome.about.changeTimeLanguage")}</button>
              </p>
              <Button type="submit" className="fr-button" loading={busy}>
                {t("welcome.next")}
                <Icon icon={ArrowRight01Icon} />
              </Button>
            </form>
          )}

          {step === "done" && (
            // A real navigation, not a router push: the gate that sent the person here is a server layout, read again
            // only on a request, and so is a new language.
            <Button type="button" className="fr-button" onClick={() => window.location.assign(APP_HOME)}>
              {t("welcome.done.home")}
              <Icon icon={ArrowRight01Icon} />
            </Button>
          )}
        </div>
      </div>

      <input
        ref={picker}
        type="file"
        accept={PHOTO_TYPES}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          void photo.send(file);
        }}
      />

      {changing && (
        <TimeLanguageWindow
          wide={wide}
          zone={zone}
          language={chosenLanguage}
          companyTimeZone={settings.data?.companyTimeZone}
          onSavedAction={({ zone: saved, languageChanged }) => {
            if (saved !== undefined) setPickedZone(saved);
            // The catalogue is read on the server, and what is typed here stays. A finished welcome's page answers
            // with Home, so there the language waits for Go to Home.
            if (languageChanged && !completed.current) router.refresh();
          }}
          onClose={() => setChanging(false)}
        />
      )}
    </WelcomeFrame>
  );
};
