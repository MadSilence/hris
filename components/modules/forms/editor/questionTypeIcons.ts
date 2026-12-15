import {
  Attachment01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  CheckmarkSquare02Icon,
  HashtagIcon,
  RadioButtonIcon,
  SlidersHorizontalIcon,
  TextAlignJustifyLeftIcon,
  TextIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import type { QuestionType } from "@/models/forms";

export const QUESTION_TYPE_ICON: Record<QuestionType, IconSvgElement> = {
  SHORT_TEXT: TextIcon,
  LONG_TEXT: TextAlignJustifyLeftIcon,
  NUMBER: HashtagIcon,
  DATE: Calendar03Icon,
  YES_NO: CheckmarkCircle02Icon,
  SINGLE_CHOICE: RadioButtonIcon,
  MULTIPLE_CHOICE: CheckmarkSquare02Icon,
  PROFILE_FIELD: UserIcon,
  SCALE: SlidersHorizontalIcon,
  FILE: Attachment01Icon,
};
