"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Banner } from "@/components/desact/alert";
import { Icon } from "@/components/desact/icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import SettingsTrail from "@/components/layout/SettingsTrail";
import { accentAttributes, accentHex } from "@/lib/theme/accent";
import type { CompanyAppearance, CompanyBackground } from "@/models/company/CompanyAppearance";
import type { UpdateCompanyAppearanceRequest } from "@/api/modules/company/modules/appearance/dto";
import {
  accentToSave,
  autoLight,
  customOf,
  sameAccent,
  startingBackground,
} from "@/components/modules/settings/modules/general/companyAppearance/appearanceDraft";
import { SavedElsewhere } from "@/components/modules/settings/shared/SettingsSheet";
import { useSavedElsewhere } from "@/components/hooks/useSavedElsewhere";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { ColorRings } from "@/components/modules/settings/modules/general/companyAppearance/components/ColorRings";
import { LogoDropZone } from "@/components/modules/settings/modules/general/companyAppearance/components/LogoDropZone";
import { AppearanceStage } from "@/components/modules/settings/modules/general/companyAppearance/components/AppearanceStage";

/** "Saving…" stays at least this long: a save faster than the eye reads as a click that did nothing. */
const MIN_SAVING_MS = 500;
/** How long "Saved. Everyone … sees it now." stays before the line settles to "All changes are saved" */
const SAVED_NOTE_MS = 4000;

type Props = {
  appearance: CompanyAppearance;
  companyName: string;
  logoUrl: string | null;
  /** The company's address, for the previews' browser bar. */
  address: string;
  /** The provider buttons of the company's login page, for its preview. */
  loginProviders: readonly ("GOOGLE" | "MICROSOFT")[];
  /** The reader's first name, for the Home preview's greeting. */
  viewerName?: string;
  /** SETTINGS.GENERAL EDIT: without it the page is view only (the stage still works). */
  canEdit: boolean;
  /** SETTINGS.GENERAL MANAGE: the logo's own right, as on its endpoints. */
  canChangeLogo: boolean;
  onSave: (body: UpdateCompanyAppearanceRequest) => Promise<CompanyAppearance | undefined>;
  saving: boolean;
  saveError: unknown;
  /** Resolves when the logo is in; rejects with the refusal. */
  onUploadLogo: (file: File) => Promise<void>;
  onRemoveLogo: () => Promise<void>;
  uploadingLogo: string | null;
  logoRefused: boolean;
};

/**
 * Settings → General → Appearance. Picking repaints the stage, the heading's second line and Save; the rest of the
 * page keeps the saved colour until Save.
 */
export function AppearancePage({
  appearance,
  companyName,
  logoUrl,
  address,
  loginProviders,
  viewerName,
  canEdit,
  canChangeLogo,
  onSave,
  saving,
  saveError,
  onUploadLogo,
  onRemoveLogo,
  uploadingLogo,
  logoRefused,
}: Props) {
  const t = useTranslations("settings.appearance");

  const [accent, setAccentState] = React.useState<string | null>(appearance.accent);
  const [background, setBackgroundState] = React.useState<CompanyBackground>(() => startingBackground(appearance));
  /** The background goes with the save once somebody chose it, or once auto-Light put it into the draft. */
  const [backgroundInDraft, setBackgroundInDraft] = React.useState(() => autoLight(appearance));
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [codeInvalid, setCodeInvalid] = React.useState(false);
  const [justSaved, setJustSaved] = React.useState(false);
  /** From the click until the save is answered and the minimum has passed; a second click meanwhile does nothing. */
  const [holding, setHolding] = React.useState(false);
  const holdingRef = React.useRef(false);
  const [fileName, setFileName] = React.useState<string | null>(null);

  const dirty = !sameAccent(accent, appearance.accent) || background !== appearance.background;

  // What the page was opened with, whose version goes back on Save so a colleague's save in between is refused. It
  // follows the latest read only while the page is clean; after this page's own save it holds what that produced.
  const [from, setFrom] = React.useState(appearance);
  React.useEffect(() => {
    if (!dirty) setFrom(appearance);
  }, [dirty, appearance]);
  const elsewhere = useSavedElsewhere(from.version, appearance.version, () => {
    // What was not picked here takes their choice.
    if (sameAccent(accent, from.accent)) setAccentState(appearance.accent);
    if (background === from.background) setBackgroundState(appearance.background);
    setFrom(appearance);
  });
  const guard = useUnsavedChangesGuard(canEdit && dirty);

  // Auto-Light: a logo uploaded here that turns out to have two or three colours, in a company that never chose its
  // background, puts Light into the draft — unless somebody has picked a background on this page already.
  const logoColorsKey = appearance.logoColors.join(",");
  const backgroundTouched = React.useRef(false);
  React.useEffect(() => {
    if (!backgroundTouched.current && autoLight(appearance)) {
      setBackgroundState("LIGHT");
      setBackgroundInDraft(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new set of logo colours re-offers it
  }, [logoColorsKey]);

  const setAccent = (next: string) => {
    setAccentState(next);
    setJustSaved(false);
  };
  const setBackground = (next: CompanyBackground) => {
    backgroundTouched.current = true;
    setBackgroundState(next);
    setBackgroundInDraft(true);
    setJustSaved(false);
  };

  React.useEffect(() => {
    if (!justSaved) return;
    const timer = window.setTimeout(() => setJustSaved(false), SAVED_NOTE_MS);
    return () => window.clearTimeout(timer);
  }, [justSaved]);

  const save = async (): Promise<boolean> => {
    if (holdingRef.current) return false;
    if (codeInvalid) {
      setPickerOpen(true);
      return false;
    }
    if (!dirty) {
      // Save is never disabled: pressed with nothing to save, it answers with the settled line.
      setJustSaved(false);
      return true;
    }
    holdingRef.current = true;
    setHolding(true);
    const [saved] = await Promise.all([
      onSave({
        accent: accentToSave(accent),
        ...(backgroundInDraft ? { background } : {}),
        version: from.version,
      }).catch((refusal: unknown) => {
        elsewhere.refused(refusal);
        return undefined;
      }),
      new Promise((resolve) => window.setTimeout(resolve, MIN_SAVING_MS)),
    ]);
    holdingRef.current = false;
    setHolding(false);
    if (!saved) return false;
    setFrom(saved);
    elsewhere.clear();
    setBackgroundInDraft(false);
    backgroundTouched.current = false;
    setJustSaved(true);
    return true;
  };

  const upload = async (file: File) => {
    // A logo saves itself: drop the stale "Saved" message.
    setJustSaved(false);
    try {
      await onUploadLogo(file);
      setFileName(file.name);
    } catch {
      // The refusal is shown by the drop zone, anything else by the card — both from the container.
    }
  };

  const tried = accentHex(accent);
  const saveIsland = accentAttributes(accent);

  const busy = saving || holding;
  const status = (() => {
    // "Saving…" is read inside the button; a second copy beside it would say it twice.
    if (busy) return null;
    if (saveError && !isSavedElsewhere(saveError) && dirty) {
      return (
        <span role="alert" className="flex items-start gap-1.5 text-status-declined-text">
          <Icon icon={Alert02Icon} size="sm" className="mt-px shrink-0" />
          <span>
            {t("status.failed")}
          </span>
        </span>
      );
    }
    if (dirty) return <span className="whitespace-nowrap text-tertiary">{t("status.dirty")}</span>;
    if (justSaved) {
      return (
        <span className="flex items-center gap-1.5 text-status-approved-text">
          <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-status-approved-icon" />
          <span>{t("status.justSaved", { company: companyName })}</span>
        </span>
      );
    }
    return <span className="whitespace-nowrap text-tertiary">{t("status.saved")}</span>;
  })();

  return (
    <div className="appearance-page">
      <div className="appearance-column">
        <div className="appearance-steps">
          <AppearanceIntro companyName={companyName} tried={tried} />

          {!canEdit ? <Banner>{t("readOnly")}</Banner> : null}
          {dirty && elsewhere.shown && <SavedElsewhere className="mb-0" />}

          <Step number={1} title={t("steps.logo")}>
            <LogoDropZone
              companyName={companyName}
              logoUrl={logoUrl}
              fileName={fileName}
              uploading={uploadingLogo}
              refused={logoRefused}
              readOnly={!canChangeLogo}
              onFile={(file) => void upload(file)}
              onRemove={() => {
                setFileName(null);
                setJustSaved(false);
                void onRemoveLogo().catch(() => undefined);
              }}
            />
          </Step>

          <Step number={2} title={t("steps.color")}>
            <ColorRings
              value={accent}
              onChange={setAccent}
              logoColors={appearance.logoColors}
              ownStart={customOf(accent) ?? tried.toLowerCase()}
              pickerOpen={pickerOpen}
              onPickerOpenChange={setPickerOpen}
              codeInvalid={codeInvalid}
              onCodeInvalidChange={setCodeInvalid}
              disabled={!canEdit}
            />
          </Step>

          <div className="flex items-center justify-between gap-4">
            <StepTitle number={3} title={t("steps.background")} />
            <SegmentedControl<CompanyBackground>
              aria-label={t("background.label")}
              value={background}
              onChange={setBackground}
              disabled={!canEdit}
              fill={false}
              className="h-9 rounded-pill p-[3px] [&_button]:rounded-pill [&_button]:px-3.5 [&_button[aria-checked=true]]:font-semibold"
              options={[
                { value: "COLOR", label: t("background.color") },
                { value: "LIGHT", label: t("background.light") },
              ]}
            />
          </div>
        </div>

        {canEdit ? (
          <div className="appearance-save">
            <span data-theme="light" data-accent={saveIsland["data-accent"]} style={saveIsland.style as React.CSSProperties | undefined} className="inline-flex">
              <Button type="button" size="lg" onClick={() => void save()} loading={busy} loadingLabel={t("status.saving")}>
                {t("save")}
              </Button>
            </span>
            <p className="m-0 min-w-0 text-body" aria-live="polite">{status}</p>
          </div>
        ) : null}
      </div>

      <AppearanceStage
        accent={accent}
        draft={dirty}
        address={address}
        loginProviders={loginProviders}
        viewerName={viewerName}
        companyName={companyName}
        logoUrl={logoUrl}
        background={background}
        logoColors={appearance.logoColors}
      />
      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={save}
        changes={Number(!sameAccent(accent, appearance.accent)) + Number(background !== appearance.background)}
      />
    </div>
  );
}

/** The trail, the heading — its second line in the colour being tried — and the lead; the loading state's too. */
export function AppearanceIntro({ companyName, tried }: { companyName: string; tried?: string }) {
  const t = useTranslations("settings.appearance");
  const tMenu = useTranslations("navigation.settingsMenu.items");
  return (
    <div className="appearance-intro">
      <SettingsTrail current={tMenu("appearance")} />
      <h1
        className="appearance-heading text-primary"
        style={tried ? ({ "--appearance-tried": tried } as React.CSSProperties) : undefined}
      >
        {t.rich("heading", {
          company: companyName,
          br: () => <br />,
          em: (chunks) => (tried ? <em>{chunks}</em> : <span>{chunks}</span>),
        })}
      </h1>
      <p className="m-0 text-auth-lead text-secondary">{t("lead")}</p>
    </div>
  );
}

function StepTitle({ number, title }: { number: number; title: string }) {
  return (
    <h2 className="m-0 flex items-center gap-2.5 text-card-title text-primary">
      <span className="appearance-step-number" aria-hidden>{number}</span>
      {title}
    </h2>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <StepTitle number={number} title={title} />
      {children}
    </section>
  );
}
