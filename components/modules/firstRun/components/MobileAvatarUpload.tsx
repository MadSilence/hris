"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Tick02Icon } from "@hugeicons/core-free-icons";

import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { ActionStatus } from "@/components/models/ActionStatus";
import { uploadAvatarByTokenAction } from "@/components/modules/firstRun/actions";
import { errorCodes } from "@/lib/errors/codes";
import { isPhotoTooBig, PHOTO_TYPES, shrinkPhoto } from "@/lib/photoFile";
import { displayName } from "@/models/user/personName";
import { DeadPhotoCode, type DeadCode } from "./DeadPhotoCode";
import { PhotoRing, WelcomeCard } from "./WelcomeCard";

/**
 * The phone's side of the code: the ring opens the phone's gallery (the input asks for an image, not the camera). It
 * names only the person and the company — a stolen code should be worth a photo on one profile, not a directory.
 */
export const MobileAvatarUpload: React.FC<{ token: string; firstName: string | null; lastName?: string | null; company: string }> = ({
  token,
  firstName,
  lastName = null,
  company,
}) => {
  const t = useTranslations("firstRun");
  const input = React.useRef<HTMLInputElement>(null);
  const [state, setState] = React.useState<"idle" | "sending" | "done" | DeadCode>("idle");
  const [problem, setProblem] = React.useState<string | null>(null);

  const send = async (picked: File | undefined) => {
    if (!picked) return;
    setProblem(null);
    setState("sending");
    const file = await shrinkPhoto(picked);
    if (isPhotoTooBig(file)) {
      setProblem(t("photo.tooBig"));
      setState("idle");
      return;
    }
    const form = new FormData();
    form.append("token", token);
    form.append("file", file);
    // A request the server refuses before the action runs (a lost connection) rejects instead of answering.
    const res = await uploadAvatarByTokenAction(form).catch(() => null);
    if (res?.status === ActionStatus.SUCCESS) return setState("done");
    if (res?.code === errorCodes.avatar.AVATAR_UPLOAD_LINK_REPLACED) return setState("replaced");
    if (res?.code === errorCodes.avatar.AVATAR_UPLOAD_LINK_INVALID) return setState("expired");
    // The code is given back by a photo that did not get through, so the same page can try again.
    const wrongFile = res?.code === errorCodes.avatar.AVATAR_FILE_TYPE_NOT_ALLOWED;
    setProblem((wrongFile && res?.errorMessage) || t("photo.failed"));
    setState("idle");
  };

  if (state === "replaced" || state === "expired") return <DeadPhotoCode why={state} />;

  if (state === "done") {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
          <Icon icon={Tick02Icon} size="lg" />
        </span>
        <h1 className="text-auth-title text-primary">{t("mobileAvatar.done.title")}</h1>
        <p className="text-auth-lead text-secondary">{t("mobileAvatar.done.body")}</p>
      </div>
    );
  }

  const name = displayName({ firstName, lastName });
  return (
    <div className="fr-steps" data-step="photo">
      <header className="fr-step-head">
        <h1 className="fr-title">{firstName ? t("mobileAvatar.greeting", { name: firstName }) : t("mobileAvatar.greetingNoName")}</h1>
        <p className="fr-lead">{t("mobileAvatar.lead", { company })}</p>
      </header>
      <WelcomeCard
        ring={
          <PhotoRing
            photoUrl={null}
            name={name}
            busy={state === "sending"}
            label={problem ? t("photo.tryAgain") : t("photo.choose")}
            onChoose={() => input.current?.click()}
          />
        }
        name={name}
        job=""
        rows={[]}
      />
      <div className="fr-step-body">
        <FieldError className="fr-photo-problem">{problem}</FieldError>
      </div>
      <input
        ref={input}
        type="file"
        accept={PHOTO_TYPES}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void send(file);
        }}
      />
    </div>
  );
};
