import {
  Airplane01Icon, BankIcon, BookOpen01Icon, Briefcase01Icon, Building03Icon, Car01Icon, ContractsIcon, FavouriteIcon, FileIcon,
  FirstAidKitIcon, GiftIcon, Globe02Icon, Home01Icon, Layers01Icon, Money03Icon, MortarboardIcon, NoteIcon, Route01Icon,
  Settings01Icon, Shield01Icon, Target02Icon, TranslateIcon, TShirtIcon, UserAccountIcon, UserIcon, UserMultipleIcon, WorkHistoryIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import type { AttributeGroupKey } from "@/models/attribute/systemKeys";

/** The icons a section of the profile can carry, by the name it is stored under. */
export const SECTION_ICONS = {
  layers: Layers01Icon,
  briefcase: Briefcase01Icon,
  person: UserIcon,
  badge: UserAccountIcon,
  people: UserMultipleIcon,
  money: Money03Icon,
  bank: BankIcon,
  history: WorkHistoryIcon,
  shield: Shield01Icon,
  gear: Settings01Icon,
  home: Home01Icon,
  route: Route01Icon,
  car: Car01Icon,
  globe: Globe02Icon,
  contract: ContractsIcon,
  note: NoteIcon,
  shirt: TShirtIcon,
  language: TranslateIcon,
  cap: MortarboardIcon,
  book: BookOpen01Icon,
  health: FirstAidKitIcon,
  heart: FavouriteIcon,
  gift: GiftIcon,
  target: Target02Icon,
  plane: Airplane01Icon,
  building: Building03Icon,
  file: FileIcon,
} as const satisfies Record<string, IconSvgElement>;

export type SectionIconName = keyof typeof SECTION_ICONS;
export const SECTION_ICON_NAMES = Object.keys(SECTION_ICONS) as SectionIconName[];

const OWN: Record<AttributeGroupKey, SectionIconName> = {
  EMPLOYMENT: "briefcase",
  PERSONAL: "badge",
  EMERGENCY: "people",
  PAYROLL: "money",
  BANK_DETAILS: "bank",
  QUALIFICATIONS: "history",
  PUBLIC_PROFILE: "person",
  ACCOUNT: "shield",
};

const isIconName = (name: string | null | undefined): name is SectionIconName =>
  !!name && Object.prototype.hasOwnProperty.call(SECTION_ICONS, name);

/** The icon the company picked, else noddo's own for its section, else the plain one. */
export const sectionIconName = (icon: string | null | undefined, systemKey: AttributeGroupKey | null | undefined): SectionIconName =>
  isIconName(icon) ? icon : systemKey ? OWN[systemKey] : "layers";

export const sectionIcon = (icon: string | null | undefined, systemKey?: AttributeGroupKey | null): IconSvgElement =>
  SECTION_ICONS[sectionIconName(icon, systemKey)];
