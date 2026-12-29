import type { ReactNode } from "react";

import type { IconSvgElement } from "@/components/desact/icon";
import type { CardLook } from "@/components/modules/organization/orgChart/components/CardParts";
import type { LayoutTree, Size } from "@/components/modules/organization/orgChart/layout/orgLayout";
import type { ChartBy } from "@/components/modules/organization/orgChart/utils/chartView";

export type CardState = {
  look: CardLook;
  picked: boolean;
  /** Edit mode, and the reader may move this one. */
  grip: boolean;
  fold?: { count: number; folded: boolean; onToggle: () => void };
};

/** How a card is moved by hand; `null` in place of an upper card is "nobody above". */
export type ChartEditing = {
  allowed: boolean;
  toolLabel: string;
  title: string;
  hint: string;
  movable: (id: string) => boolean;
  /** Whether a card let go here, over no drop place, would stand under nobody. */
  isTop: (overId: string | null, inGroup: boolean) => boolean;
  canPut: (id: string, underId: string | null) => boolean;
  put: (id: string, underId: string | null) => void;
  /** How the card under the held one is drawn. */
  targetLook: CardLook;
  /** Above the card a held one is over: what letting go does. */
  words: ((id: string, underId: string) => string) | null;
  /** The drop place pinned to the viewport, for "nobody above". */
  place: {
    icon: IconSvgElement;
    iconSize: "sm" | "md";
    label: string;
    shownFor: (id: string) => boolean;
    className: string;
    idleClassName: string;
  };
};

/** What one view of the chart puts on the canvas. */
export type ChartContent = {
  by: ChartBy;
  trees: LayoutTree[];
  /** The cards of the "No manager" group. */
  group: string[];
  /** The size of a card that is not open. */
  size: (id: string) => Size;
  /** What the pill of a card with this many right under it says. */
  foldCount: (id: string, children: number) => number;
  /** Whom the address names: the chart opens on them. */
  focusId: string | null;
  /** The cards lit up together, the rest faded; `id` tells one lit set from the next. */
  lit: { id: string; cards: ReadonlySet<string> } | null;
  card: (id: string, state: CardState) => ReactNode;
  dragged: (id: string) => ReactNode;
  /** The card's words in the downloaded picture. */
  imageCard: (id: string) => { title: string; lines: string[] } | null;
  /** The rail's own way to the reader. */
  finder: ReactNode;
  /** The view's own tool at the end of the top row. */
  tool: ReactNode;
  /** What stands at the bottom of the canvas. */
  footer: ReactNode;
  editing: ChartEditing;
};
