"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  BehanceIcon,
  Call02Icon,
  Copy01Icon,
  DribbbleIcon,
  FacebookIcon,
  FigmaIcon,
  GithubIcon,
  GitlabIcon,
  InstagramIcon,
  Link01Icon,
  Linkedin01Icon,
  MailIcon,
  MediumIcon,
  NewTwitterIcon,
  TelegramIcon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { pronounsBesideName } from "@/models/user/pronouns";
import { linkHandle, linkSite, normalizeLink, shortenEmailMiddle, type LinkSite } from "../../lib";
import { NamePill, type NameSound } from "./NamePill";

const SITE_ICONS: Record<LinkSite, IconSvgElement> = {
  linkedin: Linkedin01Icon,
  dribbble: DribbbleIcon,
  behance: BehanceIcon,
  github: GithubIcon,
  gitlab: GitlabIcon,
  x: NewTwitterIcon,
  instagram: InstagramIcon,
  youtube: YoutubeIcon,
  figma: FigmaIcon,
  medium: MediumIcon,
  facebook: FacebookIcon,
  telegram: TelegramIcon,
  other: Link01Icon,
};

/** A name this long no longer fits one line at the card's size: it steps down and may take two. */
const LONG_NAME = 22;

export type BusinessCardProps = {
  name: string;
  pronouns?: string | null;
  jobTitle?: string | null;
  teams?: string[];
  email?: string | null;
  phone?: string | null;
  linkedin?: string | null;
  links?: string[];
  sound?: NameSound | null;
  /** The viewer's Light look: a white card with the accent kept for the job line and the ring. */
  light?: boolean;
};

/**
 * The person on one card in the company's colour — who, what, and how to reach them. It is also the edit's live
 * preview, so it takes plain values rather than the profile.
 */
export const BusinessCard: React.FC<BusinessCardProps> = ({
  name,
  pronouns,
  jobTitle,
  teams = [],
  email,
  phone,
  linkedin,
  links = [],
  sound,
  light = false,
}) => {
  const t = useTranslations("publicProfile");
  const tCommon = useTranslations("common");
  const pronounsText = pronounsBesideName(tCommon, pronouns);
  const jobLine = [jobTitle, teams.join(", ")].filter(Boolean).join(" · ");
  const shortEmail = email ? shortenEmailMiddle(email) : "";

  const copyEmail = async () => {
    if (!email) return;
    if (await copyText(email)) showSuccess(t("page.emailCopied"));
    else showError(new Error(tCommon("states.copyFailed")));
  };

  const contactClass = cn(
    "flex min-w-0 items-center gap-2 text-body font-medium hover:underline",
    light ? "text-primary" : "text-on-accent",
  );
  const iconClass = light ? "shrink-0 text-secondary" : "shrink-0 text-on-accent/70";
  const allLinks = [linkedin, ...links].filter((l): l is string => !!l);

  return (
    <div
      className={cn(
        "relative flex min-h-[310px] w-[560px] max-w-full shrink-0 flex-col overflow-hidden rounded-profile-card px-[34px] py-[30px]",
        "@max-[1000px]/page:w-[460px]",
        light ? "bg-card text-primary shadow-profile-card-light" : "bg-accent text-on-accent shadow-profile-card",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-[-130px] left-[370px] size-[300px] rounded-pill border-[34px]",
          light ? "border-accent-muted" : "border-on-accent/7",
        )}
      />

      <div className="relative flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h2
          className={cn(
            "min-w-0 font-heading [overflow-wrap:anywhere]",
            name.length > LONG_NAME ? "line-clamp-2 text-profile-card-name-long" : "text-profile-card-name",
          )}
        >
          {name}
        </h2>
        {pronounsText && (
          <span className={cn("text-body", light ? "text-tertiary" : "text-on-accent/70")}>{pronounsText}</span>
        )}
        {sound && <NamePill sound={sound} name={name} light={light} />}
      </div>

      {jobLine && (
        <p className={cn("relative mt-2 text-body", light ? "text-accent-text" : "text-on-accent/85")}>{jobLine}</p>
      )}

      <div className="relative mt-auto grid grid-cols-[repeat(2,minmax(0,max-content))] gap-x-7 gap-y-2 pt-6">
        {email && (
          <span className="flex min-w-0 items-center gap-1.5">
            <a href={`mailto:${email}`} title={email} className={contactClass}>
              <Icon icon={MailIcon} size="sm" className={iconClass} />
              <span className="truncate">{shortEmail}</span>
            </a>
            {shortEmail !== email && (
              <button
                type="button"
                onClick={copyEmail}
                aria-label={t("page.copyEmail")}
                title={t("page.copyEmail")}
                className={cn("flex size-6 shrink-0 items-center justify-center rounded-control", light ? "hover:bg-subtle" : "hover:bg-on-accent/15")}
              >
                <Icon icon={Copy01Icon} size="sm" className={iconClass} />
              </button>
            )}
          </span>
        )}
        {phone && (
          <a href={`tel:${phone.replace(/\s+/g, "")}`} className={contactClass}>
            <Icon icon={Call02Icon} size="sm" className={iconClass} />
            <span className="truncate">{phone}</span>
          </a>
        )}
        {allLinks.map((link, i) => (
          <a
            key={`${i}-${link}`}
            href={normalizeLink(link)}
            target="_blank"
            rel="noopener noreferrer"
            title={link}
            className={contactClass}
          >
            <Icon icon={SITE_ICONS[linkSite(link)]} size="sm" className={iconClass} />
            <span className="truncate">{linkHandle(link)}</span>
          </a>
        ))}
      </div>
    </div>
  );
};
