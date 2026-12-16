
import * as React from "react";

import { cn } from "@/lib/cn";
import { SCENE_LABELS, SCENES, type Scene } from "./scenes";

/*
 * A ring illustration (static). Decorative unless `labelled`. A scene without an `-s` cut is never drawn under 160
 * (its lines would fall under 2 px), so `size="s"` draws the `-s` cut or the scene at 160 — except `keepSmall`.
 */
const WIDTHS = { s: 96, m: 200, l: 360 } as const;
/** The smallest an uncut scene is drawn — M's lower bound. */
const UNCUT_MIN_WIDTH = 160;

/** The scene a size draws: `size="s"` takes the `-s` cut where one exists. */
const sceneFor = (scene: Scene, size: keyof typeof WIDTHS): Scene => {
  if (size !== "s" || scene.endsWith("-s")) return scene;
  const cut = `${scene}-s`;
  return cut in SCENES ? (cut as Scene) : scene;
};

export function Illustration({
  scene,
  size = "m",
  labelled = false,
  keepSmall = false,
  className,
}: {
  scene: Scene;
  size?: keyof typeof WIDTHS;
  labelled?: boolean;
  /** Home's widgets only: an uncut scene stays at 96. */
  keepSmall?: boolean;
  className?: string;
}) {
  const drawn = sceneFor(scene, size);
  // React's ids carry punctuation that a `url(#…)` reference does not survive in every browser.
  const uid = `il${React.useId().replace(/[^\w-]/g, "")}`;
  const art = SCENES[drawn];
  const width = size === "s" && !drawn.endsWith("-s") && !keepSmall ? UNCUT_MIN_WIDTH : WIDTHS[size];
  return (
    <svg
      viewBox="0 0 240 150"
      width={width}
      height={(width * 150) / 240}
      fill="none"
      role={labelled ? "img" : undefined}
      aria-label={labelled ? SCENE_LABELS[drawn] : undefined}
      aria-hidden={labelled ? undefined : true}
      className={cn("shrink-0 text-(--illustration-ring)", className)}
    >
      {typeof art === "function" ? art(uid) : art}
    </svg>
  );
}
