"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Input } from "@/components/desact/input";
import type { SignerInput } from "@/api/modules/signing/dto";
import type { TemplateReadiness } from "@/models/documentTemplates";
import { isEmail } from "@/lib/email";

type Guest = { name: string; email: string };
const NOBODY: Guest = { name: "", email: "" };

/** Who the signers outside the company are: asked before the document goes out. */
export const GuestsWindow: React.FC<{
  guests: TemplateReadiness["signers"];
  busy: boolean;
  onSend: (signers: SignerInput[]) => void;
  onClose: () => void;
}> = ({ guests, busy, onSend, onClose }) => {
  const t = useTranslations("documentTemplates.forPerson");
  const tSend = useTranslations("documentSendings.send");
  const [who, setWho] = React.useState<Record<string, Guest>>({});
  const [tried, setTried] = React.useState(false);
  const id = React.useId();
  const of = (key: string) => who[key] ?? NOBODY;
  const change = (key: string, next: Partial<Guest>) => setWho((all) => ({ ...all, [key]: { ...NOBODY, ...all[key], ...next } }));
  const right = guests.every((g) => of(g.key).name.trim() && isEmail(of(g.key).email));

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent frame="simple" className="sm:max-w-[480px]">
        <form
          className="flex flex-col gap-6"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setTried(true);
            if (right) onSend(guests.map((g) => ({ key: g.key, order: g.order, label: g.label, guestName: of(g.key).name.trim(), guestEmail: of(g.key).email.trim() })));
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("guests")}</DialogTitle>
            <DialogDescription>{t("guestsHint")}</DialogDescription>
          </DialogHeader>
          {guests.map((g) => {
            const name = g.label?.trim() || tSend("guest");
            const nameError = tried && !of(g.key).name.trim() ? tSend("needGuestName") : null;
            const emailError = tried && !isEmail(of(g.key).email) ? tSend("needGuestEmail") : null;
            return (
              <div key={g.key} role="group" aria-labelledby={`${id}-${g.key}`} className="flex flex-col gap-2">
                <p id={`${id}-${g.key}`} className="text-label font-medium text-primary">
                  {name}
                </p>
                <Input
                  value={of(g.key).name}
                  onChange={(event) => change(g.key, { name: event.target.value })}
                  placeholder={tSend("namePlaceholder")}
                  aria-label={tSend("guestName", { who: name })}
                  aria-invalid={Boolean(nameError) || undefined}
                />
                <FieldError className="mt-0">{nameError}</FieldError>
                <Input
                  type="email"
                  value={of(g.key).email}
                  onChange={(event) => change(g.key, { email: event.target.value })}
                  placeholder={tSend("emailPlaceholder")}
                  aria-label={tSend("guestEmail", { who: name })}
                  aria-invalid={Boolean(emailError) || undefined}
                />
                <FieldError className="mt-0">{emailError}</FieldError>
              </div>
            );
          })}
          <DialogFooter>
            <DialogCancel>{t("cancel")}</DialogCancel>
            <Button type="submit" loading={busy}>
              {t("send")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
