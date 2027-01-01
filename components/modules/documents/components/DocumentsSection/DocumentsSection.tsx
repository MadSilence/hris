"use client";

import { firstWordOf } from "@/models/user/personName";
import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Delete02Icon, FileImportIcon, HourglassIcon, SignatureIcon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SearchBox } from "@/components/ui/SearchBox";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { PreviewDocumentModal } from "@/components/modules/personalDocuments/components/modals/PreviewDocumentModal";
import { documentService } from "@/components/modules/personalDocuments/services/documentService";
import { useIsDemo } from "@/components/modules/demo";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import type { EnvelopeDTO, SectionDocumentRow, SectionExpiringRow, SectionFacet, SectionSigningRow } from "@/api/modules/signing/dto";
import { useSectionCounts, useSectionFacets } from "../../hooks/useDocumentsSection";
import type { SectionFilters } from "@/models/documents";
import { useInvalidateSigning } from "@/components/modules/signing/hooks/useSigning";
import { CancelSigningButton, SigningPanel } from "@/components/modules/signing/components/SigningPanel";
import { RequestDocumentsDialog } from "../RequestDocumentsDialog";
import { RequestDocumentsWindow } from "../RequestDocumentsWindow";
import { SendForSignatureDialog, stepsFrom } from "@/components/modules/signing/components/SendForSignatureDialog";
import { PickDocumentDialog } from "../PickDocumentDialog";
import { AllDocumentsView, type SectionOrder } from "./AllDocumentsView";
import { ExpiringView } from "./ExpiringView";
import { FacetChip } from "./FacetChip";
import { RequestsView } from "./RequestsView";
import { SigningView } from "./SigningView";
import { TrashView } from "./TrashView";
import { NotDeliveredNotice, SendToPeopleDialog, useDocumentSendings, useWhenSent } from "@/components/modules/documentSendings";
import { ViewLabel } from "@/components/ui/DocumentPieces";
import PageTitle from "@/components/layout/PageTitle";
import { useAskAboutSelection } from "@/components/providers/AssistantContext";
import { useHint } from "@/components/modules/hints";

type View = "all" | "expiring" | "signing" | "requests";
/** The trash is a place of its own: it has none of the other views' filters. */
const TRASH = "trash";
const VIEWS: View[] = ["all", "expiring", "signing", "requests"];
const NO_FILTERS: SectionFilters = { q: "", personIds: [], categoryIds: [] };

/**
 * The **Documents** item: everyone's documents the reader may see, by view. The view lives in the address (`?view=`)
 * so Back and a shared link land on it.
 */
export function DocumentsSection({ initialView }: { initialView: View | typeof TRASH }) {
  const t = useTranslations("signing");
  const tSendings = useTranslations("documentSendings");
  const tOrg = useTranslations("organization");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const fromUrl = searchParams?.get("view");
  const inTrash = fromUrl ? fromUrl === TRASH : initialView === TRASH;
  const view: View = VIEWS.includes(fromUrl as View) ? (fromUrl as View) : initialView === TRASH ? "all" : initialView;
  const setView = (next: View | typeof TRASH) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.set("view", next);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const [q, setQ] = React.useState("");
  const [personIds, setPersonIds] = React.useState<string[]>([]);
  const [categoryIds, setCategoryIds] = React.useState<string[]>([]);
  const [sort, setSort] = React.useState<SectionOrder>({ by: "UPLOADED", asc: false });
  const [preview, setPreview] = React.useState<Pick<SectionDocumentRow, "document" | "personName"> | null>(null);
  const [signing, setSigning] = React.useState<SectionSigningRow | null>(null);
  const [asking, setAsking] = React.useState<{ document: DocumentDTO; personId: string; personName: string } | null>(null);
  // The Request window, with the one picked person already in it, or nobody.
  const [requesting, setRequesting] = React.useState<{ person: { id: string; name: string } | null } | null>(null);
  const [picking, setPicking] = React.useState(false);
  const [sendingToPeople, setSendingToPeople] = React.useState(false);
  const [sending, setSending] = React.useState<{
    documentId: string;
    fileName: string;
    person: { id: string; name: string };
    again?: EnvelopeDTO;
  } | null>(null);
  const sendRow = (r: SectionDocumentRow) =>
    setSending({ documentId: r.document.id, fileName: r.document.name, person: { id: r.personId, name: r.personName } });
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const askAboutSelected = useAskAboutSelection("documents", selected.size);
  const invalidate = useInvalidateSigning();
  const isDemo = useIsDemo();

  const filters: SectionFilters = React.useMemo(() => ({ q, personIds, categoryIds }), [q, personIds, categoryIds]);
  const counts = useSectionCounts(filters);
  const mayAsk = counts.data?.mayAsk === true;
  const trashed = counts.data?.trash ?? 0;
  const facets = useSectionFacets(personIds, categoryIds);
  // Followed on every view: what a sending ends with shows on all of them.
  const sendings = useDocumentSendings(NO_FILTERS, mayAsk);
  useWhenSent((sendings.data ?? []).filter((s) => s.status === "SENDING").length);

  const filtered = q.trim() !== "" || personIds.length > 0 || categoryIds.length > 0;
  const clearAll = () => {
    setQ("");
    setPersonIds([]);
    setCategoryIds([]);
  };
  const narrowing = { filtered, onClearAction: clearAll };
  const people = facets.data?.people ?? [];
  const categories = facets.data?.categories ?? [];
  const personName = (id: string) => people.find((p) => p.id === id)?.name ?? "";
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
  const onePerson: SectionFacet | null = personIds.length === 1
    ? (people.find((p) => p.id === personIds[0]) ?? { id: personIds[0], name: "", count: 0 })
    : null;
  // "Senior product designer · Design" — each part only when the reader may see it.
  const onePersonRole = [onePerson?.jobName, onePerson?.departmentName].filter(Boolean).join(" · ");

  const expiringHint = useHint("expiring-documents", view !== "expiring" && Boolean(counts.data?.expiring));

  const askFor = (r: SectionDocumentRow | SectionExpiringRow) => setAsking({ document: r.document, personId: r.personId, personName: r.personName });
  const requestFromToolbar = () => setRequesting({ person: onePerson ? { id: onePerson.id, name: onePerson.name } : null });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <PageTitle>{t("section.title")}</PageTitle>
        <p className="text-body text-secondary">{t("section.subtitle")}</p>
      </div>
      {inTrash ? <TrashView onBackAction={() => setView("all")} /> : <>
      <NotDeliveredNotice enabled={mayAsk && view !== "signing"} />
      {/* Every count stays while a list loads or fails. */}
      <SegmentedControl
        aria-label={t("section.title")}
        fill={false}
        size="window"
        className="self-start"
        options={[
          { value: "all", label: <ViewLabel label={t("section.views.all")} count={counts.data?.all} /> },
          { value: "expiring", label: <span {...expiringHint} className="contents"><ViewLabel icon={HourglassIcon} label={t("section.views.expiring")} count={counts.data?.expiring} /></span> },
          { value: "signing", label: <ViewLabel icon={SignatureIcon} label={t("section.views.signing")} count={counts.data?.signing} /> },
          { value: "requests", label: <ViewLabel icon={FileImportIcon} label={t("section.views.requests")} count={counts.data?.requests} /> },
        ]}
        value={view}
        onChange={(v) => setView(v)}
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox searchIn="documents" value={q} onChange={setQ} aria-label={t("section.search")} className="w-[260px]" size="md" />
        <FacetChip
          label={t("section.person")}
          selected={personIds}
          nameOf={personName}
          options={people}
          onChange={setPersonIds}
        />
        {/* A company with no categories is not offered the filter. */}
        {categories.length > 0 || categoryIds.length > 0 ? (
          <FacetChip
            label={t("section.category")}
            selected={categoryIds}
            nameOf={categoryName}
            options={categories}
            onChange={setCategoryIds}
          />
        ) : null}
        {filtered && (
          <Button type="button" variant="ghost" size="sm" onClick={clearAll}>
            {t("section.clearAll")}
          </Button>
        )}
        {(mayAsk || trashed > 0) && (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {trashed > 0 && (
              <Button type="button" variant="ghost" className="mr-1" onClick={() => setView(TRASH)}>
                <Icon icon={Delete02Icon} size="sm" />
                {tOrg("documents.container.trash")}
                <span className="font-normal text-tertiary tabular-nums">{trashed}</span>
              </Button>
            )}
            {mayAsk && <>
            <Button type="button" variant="secondary" onClick={requestFromToolbar}>
              <Icon icon={FileImportIcon} size="sm" />
              {t("section.request")}
            </Button>
            <Button type="button" onClick={() => setSendingToPeople(true)}>
              <Icon icon={SignatureIcon} size="sm" />
              {tSendings("send.action")}
            </Button>
            </>}
          </div>
        )}
      </div>
      {/* One person picked — a quiet strip with Open profile right after the name. */}
      {onePerson && (
        <div className="-mb-2 flex items-center gap-2.5 rounded-card bg-subtle px-3.5 py-2.5">
          <PersonAvatar name={onePerson.name} avatarUrl={onePerson.avatarUrl} size={22} />
          <PersonName id={onePerson.id} name={onePerson.name} className="text-body font-semibold text-primary" />
          {onePersonRole && <span className="truncate text-body text-tertiary">{onePersonRole}</span>}
          <Button asChild variant="ghost" size="sm" className="text-accent-text">
            <Link href={`/organization/people/${onePerson.id}/documents`}>
              {t("section.openProfile")}
              <Icon icon={ArrowRight01Icon} size="sm" className="size-3.5" />
            </Link>
          </Button>
        </div>
      )}
      {view === "all" && (
        <AllDocumentsView
          filters={filters}
          narrowing={narrowing}
          sort={sort}
          setSort={setSort}
          selected={selected}
          setSelected={setSelected}
          onAskNoddoAction={askAboutSelected}
          onOpenAction={setPreview}
          onAskAction={askFor}
          onSendAction={sendRow}
        />
      )}
      {view === "expiring" && (
        <ExpiringView filters={filters} narrowing={narrowing} onOpenAction={setPreview} onAskAction={askFor} />
      )}
      {view === "signing" && (
        <SigningView
          filters={filters}
          narrowing={narrowing}
          onOpenAction={setSigning}
          onSendAction={mayAsk ? () => setSendingToPeople(true) : undefined}
        />
      )}
      {view === "requests" && (
        <RequestsView filters={filters} narrowing={narrowing} onRequestAction={mayAsk ? requestFromToolbar : undefined} />
      )}

      </>}

      <PreviewDocumentModal
        isOpen={!!preview}
        document={preview?.document ?? null}
        getDownloadUrl={documentService.getPersonalDocumentDownloadUrl}
        fetchDocument={documentService.fetchPersonalDocument}
        onCloseAction={() => setPreview(null)}
        personFirstName={firstWordOf(preview?.personName) || null}
      />
      {asking && (
        <RequestDocumentsDialog
          open
          person={{ id: asking.personId, name: asking.personName }}
          replacing={asking.document}
          onCloseAction={() => setAsking(null)}
          onSentAction={() => {
            setAsking(null);
            void invalidate();
          }}
        />
      )}
      {requesting && (
        <RequestDocumentsWindow
          person={requesting.person}
          onCloseAction={() => setRequesting(null)}
          onSentAction={() => {
            setRequesting(null);
            void invalidate();
          }}
        />
      )}
      {sendingToPeople && (
        <SendToPeopleDialog
          onCloseAction={() => setSendingToPeople(false)}
          onFileInsteadAction={() => {
            setSendingToPeople(false);
            setPicking(true);
          }}
        />
      )}
      {picking && (
        <PickDocumentDialog
          onCloseAction={() => setPicking(false)}
          onNextAction={(row) => {
            setPicking(false);
            sendRow(row);
          }}
        />
      )}
      {sending && (
        <SendForSignatureDialog
          open
          documentId={sending.documentId}
          fileName={sending.fileName}
          person={sending.person}
          manager={null}
          demo={isDemo}
          initialSteps={sending.again ? stepsFrom(sending.again) : undefined}
          initialTitle={sending.again?.title}
          onCloseAction={() => setSending(null)}
          onSentAction={() => {
            setSending(null);
            void invalidate();
          }}
        />
      )}
      <Dialog open={!!signing} onOpenChange={(next) => !next && setSigning(null)}>
        <DialogContent size="sm">
          <DialogTitle className="sr-only">{signing?.envelope.title ?? ""}</DialogTitle>
          {signing && (
            <>
              <SigningPanel
                envelope={signing.envelope}
                canSend={signing.mayAsk}
                cancelInFooter={signing.envelope.status === "SENT"}
                onChangedAction={() => {
                  setSigning(null);
                  void invalidate();
                }}
                onSendAgainAction={() => {
                  const { envelope: again, personName: name } = signing;
                  setSigning(null);
                  if (!again.sourceDocumentId || !again.subjectUserId) return;
                  setSending({
                    documentId: again.sourceDocumentId,
                    fileName: again.title,
                    person: { id: again.subjectUserId, name },
                    again,
                  });
                }}
              />
              {signing.envelope.status === "SENT" && signing.mayAsk && (
                <DialogFooter>
                  <CancelSigningButton
                    envelope={signing.envelope}
                    onDoneAction={() => {
                      setSigning(null);
                      void invalidate();
                    }}
                  />
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
