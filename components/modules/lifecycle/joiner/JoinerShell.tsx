"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Illustration } from "@/components/illustrations/Illustration";
import { GuestFooter } from "@/components/ui/GuestPage";
import { cn } from "@/lib/cn";

/**
 * The link page's round button, in the company's colour. Round on this public page only: the app's buttons keep their
 * own shape. `size` is the drawn height — 56 for the next step, 52 for a page's one action, 48 inside a window.
 */
export const PillButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { size?: "lg" | "md" | "sm"; arrow?: boolean; asLink?: string }
>(({ size = "sm", arrow, asLink, className, children, ...props }, ref) => {
  const classes = cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-pill bg-accent text-on-accent transition-colors hover:bg-accent-hover",
    "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent-muted",
    size === "lg" && "h-14 px-7 text-joiner-button",
    size === "md" && "h-13 px-6.5 text-joiner-button-s",
    size === "sm" && "h-12 px-5.5 text-joiner-button-s",
    className,
  );
  const content = (
    <>
      {children}
      {arrow && <Icon icon={ArrowRight01Icon} className="size-4.5" />}
    </>
  );
  if (asLink) return <a href={asLink} className={classes}>{content}</a>;
  return (
    <button ref={ref} type="button" className={classes} {...props}>
      {content}
    </button>
  );
});
PillButton.displayName = "PillButton";

/** The company's mark: its logo, or its initial on its colour. */
export const CompanyMark: React.FC<{ name: string; logoUrl?: string | null; large?: boolean }> = ({ name, logoUrl, large }) => (
  <span
    className={cn(
      "flex shrink-0 items-center justify-center overflow-hidden rounded-tint bg-accent font-heading text-section-title text-on-accent",
      large ? "size-11" : "size-9",
    )}
  >
    {logoUrl ? (
      // eslint-disable-next-line @next/next/no-img-element -- the company's own logo, any size
      <img src={logoUrl} alt="" className="size-full bg-card object-contain" />
    ) : (
      name.slice(0, 1).toUpperCase()
    )}
  </span>
);

/**
 * The link page's frame: the company on the left, the joiner on the right, "Made with noddo" at the foot. No coloured
 * band — the colour lives in the welcome tile.
 */
export const JoinerShell: React.FC<{
  companyName: string | null;
  logoUrl?: string | null;
  personName?: string | null;
  /** The handbook page is read on white; every other state on the page grey. */
  surface?: "page" | "card";
  /** The company in the window's corner rather than over the column: a page with nothing of the joiner's on it. */
  corner?: boolean;
  children: React.ReactNode;
}> = ({ companyName, logoUrl, personName, surface = "page", corner, children }) => {
  const t = useTranslations("joiner");
  const name = companyName ?? "";
  return (
    <div className={cn("flex min-h-screen w-full flex-col", surface === "card" ? "bg-card" : "bg-subtle")}>
      <header
        className={cn(
          "flex w-full items-center justify-between gap-4 px-4 pt-4",
          corner ? "sm:px-10 sm:pt-8" : "mx-auto max-w-[1232px] sm:pt-10",
        )}
      >
        <span className="flex min-w-0 items-center gap-3">
          {(name || logoUrl) && <CompanyMark name={name} logoUrl={logoUrl} />}
          <span className="truncate font-heading text-section-title text-primary">{name}</span>
        </span>
        {personName && <span className="shrink-0 truncate text-body text-secondary">{personName}</span>}
      </header>
      <main className="mx-auto flex w-full max-w-[1232px] flex-1 flex-col px-4">{children}</main>
      <div className="pt-6 pb-4 sm:pb-5">
        <GuestFooter label={t("page.madeWith")} />
      </div>
    </div>
  );
};

/** A state of the whole page: an illustration, a title, a line, and at most one action. */
const PageMessage: React.FC<{
  scene: React.ComponentProps<typeof Illustration>["scene"];
  title: string;
  body: string;
  children?: React.ReactNode;
}> = ({ scene, title, body, children }) => (
  <div className="flex flex-1 flex-col items-center justify-center gap-6 py-16 text-center">
    <Illustration scene={scene} />
    <div className="flex max-w-[460px] flex-col gap-2">
      <h1 className="font-heading text-greeting text-primary">{title}</h1>
      <p className="text-joiner-moved text-secondary">{body}</p>
    </div>
    {children}
  </div>
);

/** After the joiner registered: the link shows nothing of theirs, only where to go. */
export const JoinerMoved: React.FC<{ companyName: string | null; loginUrl: string | null }> = ({ companyName, loginUrl }) => {
  const t = useTranslations("joiner");
  return (
    <PageMessage
      scene="tasks"
      title={t("moved.title")}
      body={companyName ? t("moved.body", { company: companyName }) : t("moved.bodyNoCompany")}
    >
      {loginUrl && <PillButton size="md" arrow asLink={loginUrl}>{t("moved.logIn")}</PillButton>}
    </PageMessage>
  );
};

/** A link that does not resolve — replaced by a newer one, the onboarding closed, or never whole. Nothing to retry. */
export const JoinerDeadLink: React.FC<{ companyName: string | null }> = ({ companyName }) => {
  const t = useTranslations("joiner");
  return (
    <PageMessage
      scene="something-broke"
      title={t("dead.title")}
      body={companyName ? t("dead.body", { company: companyName }) : t("dead.bodyNoCompany")}
    />
  );
};

/** The backend could not answer. The link may be fine: Try again reads it anew. */
export const JoinerLoadFailed: React.FC = () => {
  const t = useTranslations("joiner");
  const router = useRouter();
  return (
    <PageMessage scene="something-broke" title={t("failed.title")} body={t("failed.body")}>
      <PillButton size="sm" onClick={() => router.refresh()}>{t("failed.retry")}</PillButton>
    </PageMessage>
  );
};

/** The page's own shape while it loads: the two tiles, the next step, five task tiles. */
export const JoinerLoading: React.FC = () => {
  const t = useTranslations("joiner");
  return (
    <div className="flex min-h-screen w-full flex-col bg-subtle" role="status" aria-label={t("page.loading")}>
      <div className="mx-auto flex w-full max-w-[1232px] flex-col px-4 pt-4 sm:pt-10">
        <Skeleton className="h-8 w-30 rounded-tint" />
        <div className="mt-9 grid gap-4 sm:grid-cols-[1fr_389px]">
          <Skeleton className="h-33 rounded-widget sm:h-75 sm:rounded-joiner-hero" />
          <Skeleton className="h-24 rounded-widget sm:h-75 sm:rounded-joiner-hero" />
        </div>
        <Skeleton className="mt-11 h-6 w-50 rounded-tint" />
        <Skeleton className="mt-6 h-55 rounded-widget sm:rounded-joiner-hero" />
        <Skeleton className="mt-11 h-6 w-80 rounded-tint" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-18 rounded-simple-dialog sm:h-44 sm:rounded-widget" />)}
        </div>
      </div>
    </div>
  );
};
