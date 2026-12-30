"use client";

import * as React from "react";
import { Camera01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { initialsOf } from "@/models/user/personName";

/** The ring a photo goes into. With `onChoose` it is the button that opens the file picker. */
export function PhotoRing({
  photoUrl,
  name,
  initials = false,
  busy = false,
  label,
  onChoose,
}: {
  photoUrl: string | null;
  name: string;
  /** Without a photo, the person's letters in place of the camera. */
  initials?: boolean;
  busy?: boolean;
  /** What the ring asks for; written inside it on a phone, where it is the only button. */
  label?: string;
  onChoose?: () => void;
}) {
  const inside = busy ? (
    <NodRing size="md" label="" />
  ) : photoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- a backend-hosted photo of unknown size
    <img src={photoUrl} alt={onChoose ? "" : name} className="fr-arrived" />
  ) : initials ? (
    <span className="fr-ring-initials">{initialsOf(name)}</span>
  ) : (
    <>
      <Icon icon={Camera01Icon} className="fr-ring-camera" />
      {label && <span className="fr-ring-label" aria-hidden="true">{label}</span>}
    </>
  );
  const photo = photoUrl && !busy ? true : undefined;
  return onChoose ? (
    <button type="button" className="fr-ring" data-photo={photo} aria-label={label} aria-busy={busy || undefined} disabled={busy} onClick={onChoose}>
      {inside}
    </button>
  ) : (
    <span className="fr-ring" data-photo={photo}>{inside}</span>
  );
}

export type CardRow = { key: string; label: string; value: string };

/**
 * The person's card, filling in as they go. A row with no answer yet is a pale bar; the one being typed is lit.
 * On a phone the rows are drawn only on the last step.
 */
export function WelcomeCard({
  ring,
  name,
  job,
  rows,
  lit,
}: {
  ring: React.ReactNode;
  name: string;
  /** The job and the department, whichever there are. */
  job: string;
  rows: CardRow[];
  lit?: string | null;
}) {
  return (
    <section className="fr-card" aria-label={name}>
      {ring}
      <div className="fr-card-who">
        <h2 className="fr-card-name">{name}</h2>
        {job && <p className="fr-card-job">{job}</p>}
      </div>
      <dl className="fr-card-rows">
        {rows.map((row) => (
          <div key={row.key} data-lit={(row.key === lit && Boolean(row.value)) || undefined}>
            <dt>{row.label}</dt>
            <dd>{row.value || <span className="fr-card-blank" />}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
