"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Upload04Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { usePhotoCode, type OwnPhoto } from "@/components/modules/firstRun/photo";

/**
 * The photo's step beside the card. On a computer a code for the phone and a file, side by side in weight; on a phone
 * the card's ring is the picker, and only what can be done besides stays here.
 */
export function PhotoStep({
  photo,
  wide,
  busy,
  onChooseAction,
  onRefreshAction,
  onNextAction,
}: {
  photo: OwnPhoto;
  wide: boolean;
  /** The next step is being opened. */
  busy: boolean;
  onChooseAction: () => void;
  onRefreshAction: () => Promise<unknown>;
  onNextAction: () => void;
}) {
  const t = useTranslations("firstRun");
  const [over, setOver] = React.useState(false);
  const { code, error } = usePhotoCode(wide && !photo.isIn, onRefreshAction);

  const next = (
    <Button type="button" className="fr-button" onClick={onNextAction} loading={busy}>
      {t("welcome.next")}
      <Icon icon={ArrowRight01Icon} />
    </Button>
  );

  if (photo.isIn) {
    return (
      <div className="fr-actions">
        {next}
        <Button
          type="button"
          variant="secondary"
          className="fr-button"
          onClick={wide ? photo.chooseAnother : onChooseAction}
          loading={photo.sending}
        >
          {t("photo.chooseAnother")}
        </Button>
        {!wide && <FieldError>{photo.problem}</FieldError>}
      </div>
    );
  }

  return (
    <div className="fr-photo">
      {wide ? (
        <>
          <div className="fr-option">
            <span className="fr-qr">
              {code ? (
                // eslint-disable-next-line @next/next/no-img-element -- a data: URL drawn in this browser
                <img src={code} alt={t("photo.phone.alt")} />
              ) : (
                !error && <NodRing size="md" label="" className="text-tertiary" />
              )}
            </span>
            <div className="fr-option-words">
              <h2>{t("photo.phone.title")}</h2>
              <p>{t("photo.phone.body")}</p>
              <FieldError>{error}</FieldError>
            </div>
          </div>
          <div
            className="fr-option"
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              void photo.send(e.dataTransfer.files?.[0]);
            }}
          >
            <span className="fr-dropzone" data-over={over || undefined} aria-hidden="true"><Icon icon={Upload04Icon} /></span>
            <div className="fr-option-words">
              <h2>{t("photo.computer.title")}</h2>
              <p>{t("photo.computer.body")}</p>
              <small>{t("photo.computer.rules")}</small>
              <FieldError>{photo.problem}</FieldError>
              <Button type="button" variant="secondary" className="fr-button-small" onClick={onChooseAction} loading={photo.sending}>
                {t("photo.computer.choose")}
              </Button>
            </div>
          </div>
        </>
      ) : (
        <FieldError className="fr-photo-problem">{photo.problem}</FieldError>
      )}
      {photo.hasPhoto ? (
        next
      ) : wide ? (
        <button type="button" className="fr-keep" onClick={onNextAction} disabled={busy}>{t("photo.keepInitials")}</button>
      ) : (
        <Button type="button" variant="secondary" className="fr-button" onClick={onNextAction} loading={busy}>
          {t("photo.keepInitials")}
        </Button>
      )}
    </div>
  );
}
