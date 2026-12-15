import {
  Airplane01Icon,
  BubbleChatIcon,
  Calendar03Icon,
  FavouriteIcon,
  GiftIcon,
  Home01Icon,
  LaptopIcon,
  Logout03Icon,
  Mortarboard02Icon,
  PackageIcon,
  PineTreeIcon,
  Shield01Icon,
  StarIcon,
  Task01Icon,
  TreePalmIcon,
  WavingHand01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import type { FormIcon } from "@/models/forms";

/** The sixteen form icons, in the order Look offers them. A name the server does not know reads as the default. */
export const FORM_ICON_SVG: Record<FormIcon, IconSvgElement> = {
  TASK: Task01Icon,
  WAVING_HAND: WavingHand01Icon,
  CALENDAR: Calendar03Icon,
  LAPTOP: LaptopIcon,
  LOGOUT: Logout03Icon,
  HEART: FavouriteIcon,
  CHAT: BubbleChatIcon,
  STAR: StarIcon,
  GIFT: GiftIcon,
  PINE_TREE: PineTreeIcon,
  PALM_TREE: TreePalmIcon,
  AIRPLANE: Airplane01Icon,
  HOME: Home01Icon,
  SHIELD: Shield01Icon,
  MORTARBOARD: Mortarboard02Icon,
  PACKAGE: PackageIcon,
};

export const formIconSvg = (icon: string | null | undefined): IconSvgElement =>
  FORM_ICON_SVG[(icon ?? "TASK") as FormIcon] ?? Task01Icon;

const isAccent = (colour: string | null | undefined) => !colour || colour === "ACCENT" || !/^#[0-9a-f]{6}$/i.test(colour);

/** The form's colour as CSS: the company's accent, or one of the eleven. */
export const formColour = (colour: string | null | undefined): string => (isAccent(colour) ? "var(--accent)" : colour!);

/**
 * The header band: the accent's own muted step, or the colour at 23 % on white. Mixed, not transparent, so the band
 * reads the same over the tinted page.
 */
export const formBand = (colour: string | null | undefined): string =>
  isAccent(colour) ? "var(--accent-muted)" : `color-mix(in srgb, ${colour} 23%, white)`;

/** The page behind a form's cards — always tinted, there is no white option. */
export const formTint = (colour: string | null | undefined): string =>
  isAccent(colour) ? "var(--accent-subtle)" : `color-mix(in srgb, ${colour} 8%, white)`;
