"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { cn } from "@/lib/cn";
import { findAnchors, type PdfMark } from "./pdfMarks";
import { formatPercent } from "@/lib/formatPercent";

type PdfDocument = {
  numPages: number;
  getPage(n: number): Promise<PdfPage>;
  destroy(): Promise<void>;
};
type PdfPage = {
  getViewport(o: { scale: number }): { width: number; height: number; convertToViewportPoint(x: number, y: number): number[] };
  getTextContent(): Promise<{ items: { str?: string; transform?: number[] }[] }>;
  render(o: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }): { promise: Promise<void>; cancel(): void };
};

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

/** pdf.js, loaded on first use and only in the browser: its worker runs beside the page, never on the server. */
let loader: Promise<typeof import("pdfjs-dist")> | null = null;
const pdfjs = () => {
  loader ??= import("pdfjs-dist").then((lib) => {
    lib.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    return lib;
  });
  return loader;
};

/**
 * A PDF drawn by us with `pdf.js`: the same in every browser and readable on a phone, where the browser's own viewer
 * is weak or missing. `src` is a URL the page may fetch — a blob of the bytes it already read through the BFF.
 */
export const PdfViewer: React.FC<{
  src: string;
  title: string;
  className?: string;
  /** "stage": no strip with the file's name — the page count and zoom sit on the stage's top line. */
  layout?: "strip" | "stage";
  /** Drawn over the places whose hidden text the document carries. */
  marks?: PdfMark[];
  /** Pressing a mark; without it they are not buttons. */
  onMarkAction?: (id: string) => void;
}> = ({ src, title, className, layout = "strip", marks, onMarkAction }) => {
  const stageLayout = layout === "stage";
  const t = useTranslations("common");
  const stage = React.useRef<HTMLDivElement>(null);
  const [doc, setDoc] = React.useState<PdfDocument | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [width, setWidth] = React.useState(0);
  const [zoom, setZoom] = React.useState<(typeof ZOOMS)[number]>(1);
  const [current, setCurrent] = React.useState(1);

  React.useEffect(() => {
    let cancelled = false;
    let loaded: PdfDocument | null = null;
    setDoc(null);
    setFailed(false);
    (async () => {
      try {
        const bytes = await fetch(src).then((r) => r.arrayBuffer());
        const lib = await pdfjs();
        loaded = (await lib.getDocument({ data: new Uint8Array(bytes) }).promise) as unknown as PdfDocument;
        if (cancelled) void loaded.destroy();
        else setDoc(loaded);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      if (loaded) void loaded.destroy();
    };
  }, [src]);

  React.useEffect(() => {
    const el = stage.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onScroll = () => {
    const el = stage.current;
    if (!el) return;
    const pages = [...el.querySelectorAll<HTMLElement>("[data-page]")];
    const middle = el.scrollTop + el.clientHeight / 3;
    const seen = pages.findLast((p) => p.offsetTop <= middle);
    if (seen) setCurrent(Number(seen.dataset.page));
  };

  const step = (dir: 1 | -1) => {
    const i = ZOOMS.indexOf(zoom) + dir;
    if (i >= 0 && i < ZOOMS.length) setZoom(ZOOMS[i]);
  };

  return (
    <div className={cn("flex min-h-0 flex-col overflow-hidden bg-subtle", className)}>
      <div
        className={cn(
          "flex h-10 shrink-0 items-center justify-between gap-2",
          stageLayout ? "px-5" : "border-b border-divider bg-card px-3",
        )}
      >
        {stageLayout ? (
          <span className="text-hint tabular-nums text-tertiary">{doc ? t("pdf.page", { current, total: doc.numPages }) : ""}</span>
        ) : (
          <span className="truncate text-label text-secondary" title={title}>{title}</span>
        )}
        <div className="flex shrink-0 items-center gap-1">
          {doc && !stageLayout && (
            <span className="mr-2 text-hint tabular-nums text-tertiary">{t("pdf.page", { current, total: doc.numPages })}</span>
          )}
          {/* At either end of the scale its button is hidden in place, not greyed. */}
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t("pdf.zoomOut")} className={cn(zoom === ZOOMS[0] && "invisible")} onClick={() => step(-1)}>
            <Icon icon={MinusSignIcon} size="sm" />
          </Button>
          <span className="w-10 text-center text-hint tabular-nums text-secondary">{formatPercent(zoom * 100)}</span>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t("pdf.zoomIn")} className={cn(zoom === ZOOMS[ZOOMS.length - 1] && "invisible")} onClick={() => step(1)}>
            <Icon icon={PlusSignIcon} size="sm" />
          </Button>
        </div>
      </div>
      <div ref={stage} onScroll={onScroll} className={cn("relative min-h-0 flex-1 overflow-auto", stageLayout ? "px-5 pb-5" : "p-4")} role="document" aria-label={title}>
        {failed ? (
          <p className="py-16 text-center text-body text-secondary">{t("pdf.failed")}</p>
        ) : !doc || width === 0 ? (
          <div className="flex justify-center py-16"><NodRing size="md" /></div>
        ) : (
          <div className={cn("mx-auto flex w-fit flex-col items-center", stageLayout ? "gap-5" : "gap-4")}>
            {Array.from({ length: doc.numPages }, (_, i) => (
              <PdfPageCanvas
                key={i}
                doc={doc}
                number={i + 1}
                width={stageLayout ? Math.max(200, Math.min(560, width - 40) * zoom) : Math.max(200, (width - 32) * zoom)}
                label={t("pdf.pageLabel", { n: i + 1 })}
                marks={marks}
                onMarkAction={onMarkAction}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/** One page at the given width, drawn sharp on a high-density screen; redrawn when the width changes. */
const PdfPageCanvas: React.FC<{
  doc: PdfDocument;
  number: number;
  width: number;
  label: string;
  marks?: PdfMark[];
  onMarkAction?: (id: string) => void;
}> = ({ doc, number, width, label, marks, onMarkAction }) => {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [height, setHeight] = React.useState<number | null>(null);

  React.useEffect(() => {
    let task: { cancel(): void } | null = null;
    let cancelled = false;
    (async () => {
      const page = await doc.getPage(number);
      if (cancelled || !canvas.current) return;
      const base = page.getViewport({ scale: 1 });
      const scale = width / base.width;
      const ratio = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
      const viewport = page.getViewport({ scale: scale * ratio });
      const el = canvas.current;
      el.width = Math.floor(viewport.width);
      el.height = Math.floor(viewport.height);
      el.style.width = `${Math.floor(width)}px`;
      el.style.height = `${Math.floor(viewport.height / ratio)}px`;
      setHeight(Math.floor(viewport.height / ratio));
      const context = el.getContext("2d");
      if (!context) return;
      const rendering = page.render({ canvasContext: context, viewport });
      task = rendering;
      await rendering.promise.catch(() => undefined);
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, number, width]);

  return (
    <div data-page={number} className="relative bg-card shadow-raised" style={{ width: Math.floor(width), minHeight: height ?? Math.floor(width * 1.294) }}>
      <canvas ref={canvas} aria-label={label} role="img" />
      {marks && marks.length > 0 && <PageMarks doc={doc} number={number} width={width} marks={marks} onMarkAction={onMarkAction} />}
    </div>
  );
};

const MARK_TONES: Record<PdfMark["tone"], string> = {
  empty: "border border-dashed border-accent-ring bg-accent-subtle text-accent-text",
  wrong: "border border-dashed border-status-declined-fill bg-status-declined-bg text-status-declined-text",
  filled: "bg-accent-subtle text-primary",
  plain: "text-primary",
};

/** The width at which a mark's text is the kit's 12 px; a narrower page shrinks it with the document. */
const MARK_FULL_WIDTH = 560;

const PageMarks: React.FC<{
  doc: PdfDocument;
  number: number;
  width: number;
  marks: PdfMark[];
  onMarkAction?: (id: string) => void;
}> = ({ doc, number, width, marks, onMarkAction }) => {
  const anchors = marks.map((mark) => mark.anchor).join("\n");
  const [spots, setSpots] = React.useState<{ scale: number; at: Map<string, { left: number; top: number }> } | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await doc.getPage(number);
      const found = findAnchors((await page.getTextContent()).items, anchors.split("\n"));
      if (cancelled) return;
      const scale = width / page.getViewport({ scale: 1 }).width;
      const viewport = page.getViewport({ scale });
      setSpots({
        scale,
        at: new Map([...found].map(([anchor, { x, y }]) => {
          const [left, top] = viewport.convertToViewportPoint(x, y);
          return [anchor, { left, top }];
        })),
      });
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [doc, number, width, anchors]);

  if (!spots) return null;
  return marks.map((mark) => {
    const spot = spots.at.get(mark.anchor);
    if (!spot) return null;
    const className = cn("absolute -translate-y-[calc(100%-4px)] truncate rounded-glyph px-2 py-0.5 text-left", MARK_TONES[mark.tone]);
    const style = {
      left: spot.left,
      top: spot.top,
      maxWidth: Math.max(mark.room * spots.scale, 48),
      fontSize: Math.round(12 * Math.min(1.5, Math.max(0.75, width / MARK_FULL_WIDTH))),
      lineHeight: 1.5,
    };
    return onMarkAction && mark.tone !== "plain" ? (
      <button key={mark.id} type="button" className={className} style={style} onClick={() => onMarkAction(mark.id)}>
        {mark.text}
      </button>
    ) : (
      <span key={mark.id} className={className} style={style}>{mark.text}</span>
    );
  });
};
