import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { formColour, formIconSvg } from "./formLook";

const SIZES = {
  sm: { box: "size-8 rounded-tag", icon: "sm" as const },
  md: { box: "size-9 rounded-popover", icon: "md" as const },
  lg: { box: "size-16 rounded-card", icon: "lg" as const },
};

/** A form's icon in its colour on a white bordered tile — the colour never shows as text or as the tile's fill. */
export function FormIconTile({
  colour,
  icon,
  size = "md",
  className,
}: {
  colour: string | null | undefined;
  icon: string | null | undefined;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const s = SIZES[size];
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center border border-divider bg-card", s.box, className)}
      style={{ color: formColour(colour) }}
    >
      <Icon icon={formIconSvg(icon)} size={s.icon} />
    </span>
  );
}
