"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Skeleton } from "@/components/desact/skeleton";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { showError } from "@/lib/errors/errorToast";
import { cn } from "@/lib/cn";
import { useCanAccess } from "@/components/auth";
import type { HandbookSection, SectionWrite } from "@/models/hub";
import { createHubSectionAction, updateHubSectionAction } from "../actions";
import { useHandbook, useInvalidateHub } from "../hooks";
import { AudienceDialog } from "../manage/audience";
import { DeleteSectionDialog, nextFreeColor, SectionAppearanceDialog, SectionMenu, SectionName } from "../manage/pages";
import {
  HUB_COLORS,
  HubSearchBox,
  HubLoadError,
  HubPage,
  HubState,
  HubTitle,
  hubIcon,
  IconTile,
  LoadingBlock,
  TruncatedTitle,
  useCompanyName,
} from "../shared";
import { RemovedItems } from "./RemovedItems";
import { useNewPage } from "./useNewPage";
import BackLink from "@/components/layout/BackLink";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/** A section's first pages: those waiting for the reader first, then the editor's order. */
export const orderSectionPages = <T extends { waiting: boolean }>(pages: T[]): T[] => [
  ...pages.filter((p) => p.waiting),
  ...pages.filter((p) => !p.waiting),
];

type SectionAsk = "appearance" | "audience" | "delete";

/** One section: its header, three pages and "{n} more" that opens in place; for who manages the hub, its drafts and New page. */
const SectionCardView: React.FC<{
  section: HandbookSection;
  manage: boolean;
  onNewPage: (sectionId: string) => void;
  onAsk: (what: SectionAsk, section: HandbookSection) => void;
  onRename: (section: HandbookSection, name: string) => void;
}> = ({ section, manage, onNewPage, onAsk, onRename }) => {
  const t = useTranslations("hub");
  const [open, setOpen] = React.useState(false);
  const [renaming, setRenaming] = React.useState(false);
  const pages = orderSectionPages(section.pages);
  const shown = open ? pages : pages.slice(0, 3);
  const waits = section.toAgree > 0;
  return (
    <section
      id={`section-${section.id}`}
      className="flex scroll-mt-6 flex-col gap-1 rounded-panel bg-subtle p-4"
    >
      <SectionHead
        icon={hubIcon(section.icon)}
        color={section.color}
        dot={waits}
        menu={
          section.canChange && (
            <SectionMenu
              label={t("manage.pageMenu", { title: section.name })}
              icon={section.icon}
              onRename={() => setRenaming(true)}
              onAppearance={() => onAsk("appearance", section)}
              onAudience={() => onAsk("audience", section)}
              onDelete={() => onAsk("delete", section)}
            />
          )
        }
      >
        <SectionName
          name={section.name}
          renaming={renaming}
          className="w-full"
          onRename={(name) => {
            setRenaming(false);
            if (name && name !== section.name) onRename(section, name);
          }}
        >
          <h2 className="line-clamp-2 text-card-title text-primary">{section.name}</h2>
        </SectionName>
        <span className="text-hint text-tertiary">
          {pages.length === 0 && manage
            ? t("manage.pages.emptyTitle")
            : t("handbook.pages", { count: section.pageCount })}
          {waits && (
            <span className="font-medium text-accent">
              {t("handbook.toAgreeSuffix", { count: section.toAgree })}
            </span>
          )}
        </span>
      </SectionHead>
      <ul className="mt-1.5 flex flex-col gap-1">
        {shown.map((page) => (
          <li key={page.id}>
            <Link
              href={!page.draft ? `/hub/handbook/${page.id}` : page.canChange ? `/hub/manage/pages/${page.id}/edit` : `/hub/handbook/${page.id}?preview=1`}
              className="flex h-8 items-center gap-2 rounded-control px-1.5 text-body text-primary no-underline hover:bg-card"
            >
              <Icon icon={hubIcon(page.icon)} size="sm" className="shrink-0 text-disabled" />
              <TruncatedTitle
                title={page.title || t("manage.untitled")}
                className="min-w-0 flex-1"
              />
              {page.draft && <StatusBadge status="draft" label={t("manage.pageStatus.DRAFT")} />}
              {page.waiting && (
                <span
                  aria-label={t("handbook.waits")}
                  className="size-1.5 shrink-0 rounded-pill bg-accent"
                />
              )}
            </Link>
          </li>
        ))}
        {manage && (
          <li>
            <NewPageRow onClick={() => onNewPage(section.id)} />
          </li>
        )}
      </ul>
      {pages.length > 3 && (
        <Button
          type="button"
          variant="link"
          className="mt-1 w-fit"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? t("handbook.showLess") : t("handbook.more", { count: pages.length - 3 })}
        </Button>
      )}
    </section>
  );
};

/** A card's header: the section's tile, then its name and count, over a hairline. */
const SectionHead: React.FC<{
  icon: Parameters<typeof IconTile>[0]["icon"];
  color: string | null;
  dot?: boolean;
  menu?: React.ReactNode;
  children: React.ReactNode;
}> = ({ icon, color, dot, menu, children }) => (
  <div className="flex items-center gap-3 border-b border-divider pb-3">
    <IconTile icon={icon} color={color} size={36} dot={dot} />
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
    {menu}
  </div>
);

/** "New page" at the end of a card: a row the size of a page's, in the accent. */
const NewPageRow: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const t = useTranslations("hub");
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 w-full items-center gap-2 rounded-control px-1.5 text-body font-medium text-accent hover:bg-card"
    >
      <Icon icon={PlusSignIcon} size="sm" />
      {t("manage.newPage")}
    </button>
  );
};

/**
 * "New section": a dashed card; while a section is being made, its card comes first — the name field, Enter saves
 * it, Esc drops it — with the dashed card still beside it. Its New page saves the name and starts the first page.
 */
const NewSectionCard: React.FC<{
  making: boolean;
  onStart: () => void;
  onDone: () => void;
  onNewPage: (sectionId: string) => void;
  usedColors: (string | null)[];
}> = ({ making, onStart, onDone, onNewPage, usedColors }) => {
  const t = useTranslations("hub");
  const invalidate = useInvalidateHub();
  const [name, setName] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  // The next free tag colour — never gray, which disappears on the Mist cards.
  const color = nextFreeColor(
    usedColors,
    HUB_COLORS.filter((c) => c !== "gray"),
  );

  const save = async (): Promise<string | null> => {
    const trimmed = name.trim();
    if (!trimmed) {
      onDone();
      return null;
    }
    setBusy(true);
    try {
      const created = unwrapAction(
        await createHubSectionAction({ name: trimmed, icon: "book", color, audience: null }),
      );
      await invalidate();
      setName("");
      onDone();
      return created.id;
    } catch (error) {
      showError(error);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const dashed = (
    <button
      type="button"
      onClick={onStart}
      className="flex min-h-30 items-center justify-center gap-2 self-stretch rounded-panel border border-dashed border-field p-4 text-body font-medium text-secondary hover:bg-subtle"
    >
      <Icon icon={PlusSignIcon} size="sm" />
      {t("manage.pages.newSection")}
    </button>
  );
  if (!making) return dashed;
  return (
    <>
      <section className="flex flex-col gap-1 rounded-panel bg-subtle p-4">
        <SectionHead icon={hubIcon("book")} color={color}>
          <Input
            autoFocus
            value={name}
            disabled={busy}
            aria-label={t("manage.pages.sectionName")}
            placeholder={t("manage.pages.sectionName")}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void save();
              } else if (e.key === "Escape") {
                e.preventDefault();
                setName("");
                onDone();
              }
            }}
          />
        </SectionHead>
        <div className="mt-1.5">
          <NewPageRow
            onClick={() =>
              void save().then((id) => {
                if (id) onNewPage(id);
              })
            }
          />
        </div>
      </section>
      {dashed}
    </>
  );
};

/** The handbook: every section the reader can see, in the editor's order; who manages the hub makes sections and pages here. */
export const HandbookContainer: React.FC = () => {
  const t = useTranslations("hub");
  const company = useCompanyName();
  const handbook = useHandbook();
  const canEdit = useCanAccess("HUB.HANDBOOK", "EDIT");
  const canPost = useCanAccess("HUB.NEWS", "EDIT");
  const invalidate = useInvalidateHub();
  const [making, setMaking] = React.useState(false);
  const [asked, setAsked] = React.useState<{ what: SectionAsk; section: HandbookSection } | null>(null);
  const newPage = useNewPage(() => setMaking(true));
  const data = handbook.data;

  const change = async (id: string, write: SectionWrite) => {
    try {
      unwrapAction(await updateHubSectionAction({ id, write }));
    } catch (error) {
      showError(error);
    }
    void invalidate();
  };

  // A page started where the hub has no section lands here asking for the section first, in its own card.
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("newSection") !== "1") return;
    setMaking(true);
    url.searchParams.delete("newSection");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, []);

  // `#section-{id}` scrolls to the section once the grid is there.
  React.useEffect(() => {
    if (!data || typeof window === "undefined" || !window.location.hash) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [data]);

  const lead = !data
    ? null
    : data.pageCount > 0
      ? t("handbook.lead", { company, pages: data.pageCount, sections: data.sectionCount })
      : data.sectionCount > 0
        ? t("handbook.leadSections", { company, sections: data.sectionCount })
        : t("handbook.leadEmpty", { company });
  const empty = data !== undefined && data.sections.length === 0 && !making;

  return (
    <HubPage>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col">
          <BackLink parent={{ href: "/hub", label: t("home.title") }} />
          <HubTitle className="mt-3">{t("handbook.title")}</HubTitle>
          {lead && <p className="mt-1.5 text-body text-secondary">{lead}</p>}
        </div>
        {canEdit && (
          <div className="flex shrink-0 items-center gap-2">
            <Button type="button" variant="secondary" glyph="add" onClick={() => setMaking(true)}>
              {t("manage.pages.newSection")}
            </Button>
            <Button
              type="button"
              glyph="add"
              loading={newPage.busy}
              onClick={() => void newPage.create()}
            >
              {t("manage.newPage")}
            </Button>
          </div>
        )}
      </div>
      {/* An empty handbook keeps the links: what emptied it may be what is in the trash. */}
      <div className="mt-6 flex items-center gap-4 empty:hidden">
        {!empty && (
          <HubSearchBox
            compact
            className="max-w-[400px] flex-1"
            placeholder={t("search.handbookPlaceholder")}
            pagesOnly
          />
        )}
        <RemovedItems enabled={canEdit || canPost} />
      </div>
      <div className={cn("flex flex-1 flex-col", empty ? "mt-10" : "mt-6")}>
        {handbook.isLoading ? (
          <LoadingBlock
            skeleton={
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, i) => (
                  <Skeleton key={i} className="h-56 rounded-panel" />
                ))}
              </div>
            }
          />
        ) : handbook.isError || !data ? (
          <HubLoadError
            error={handbook.error}
            title={t("handbook.error")}
            onRetry={() => void handbook.refetch()}
          />
        ) : empty ? (
          // Who manages the hub has the making buttons in the header; employees get none.
          <HubState
            scene="documents"
            size="m"
            titleSize="section"
            title={canEdit ? t("handbook.emptyManage") : t("handbook.empty")}
            line={canEdit ? t("handbook.emptyManageLine") : t("handbook.emptyLine")}
            action={
              canEdit ? (
                <Button
                  type="button"
                  glyph="add"
                  loading={newPage.busy}
                  onClick={() => void newPage.create()}
                >
                  {t("handbook.addPage")}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.sections.map((section) => (
              <SectionCardView
                key={section.id}
                section={section}
                manage={canEdit}
                onNewPage={(sectionId) => void newPage.create(sectionId)}
                onAsk={(what, one) => setAsked({ what, section: one })}
                onRename={(one, name) => void change(one.id, { name, version: one.version ?? undefined })}
              />
            ))}
            {canEdit && (
              <NewSectionCard
                making={making}
                onStart={() => setMaking(true)}
                onDone={() => setMaking(false)}
                onNewPage={(sectionId) => void newPage.create(sectionId)}
                usedColors={data.sections.map((s) => s.color)}
              />
            )}
          </div>
        )}
      </div>
      {asked?.what === "appearance" && (
        <SectionAppearanceDialog
          section={asked.section}
          onClose={() => setAsked(null)}
          onChange={(next) => {
            setAsked({ ...asked, section: { ...asked.section, ...next } });
            void change(asked.section.id, next);
          }}
        />
      )}
      {asked?.what === "audience" && asked.section.audience && (
        <AudienceDialog
          open
          subject="section"
          value={asked.section.audience}
          onOpenChange={(open) => !open && setAsked(null)}
          onApply={(audience) => void change(asked.section.id, { audience, version: asked.section.version ?? undefined })}
        />
      )}
      {asked?.what === "delete" && data && (
        <DeleteSectionDialog
          section={asked.section}
          others={data.sections.filter((s) => s.id !== asked.section.id)}
          onClose={() => setAsked(null)}
          onDone={() => {
            setAsked(null);
            void invalidate();
          }}
        />
      )}
    </HubPage>
  );
};
