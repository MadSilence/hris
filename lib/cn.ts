import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/*
 * tailwind-merge knows Tailwind's default names, not the design system's: it would read `text-body` (a size) and
 * `text-primary` (a colour) as two colours and drop one. The names below are the ones `styles/globals.css` declares.
 */
const twMerge = extendTailwindMerge({
  override: {
    theme: {
      // Every name `styles/globals.css` declares: a size missing here is dropped beside a colour, a radius or a shadow is not replaced by a later one.
      text: [
        "greeting", "moment-greeting", "moment-title", "hint-title", "settings-home", "settings-title", "settings-find", "settings-search", "window-question", "page-title", "page-title-lg", "dialog-title", "panel-title", "section-title", "card-title", "body", "label", "hint", "micro", "number", "code", "avatar-xs", "avatar-s", "initials", "step-mark",
        "auth-display", "auth-lead", "auth-title", "deck-line", "widget-title",
        "hero-s", "hero-m", "hero-l", "hero-xl", "hero-xxl",
        "home-badge-day", "home-day", "home-greeting", "home-input", "home-micro", "home-pill",
        "home-sentence", "home-sentence-m", "home-sentence-l",
        "hub-celebration", "hub-cover", "hub-doc-title", "hub-sheet-title", "hub-heading", "hub-hero", "hub-reading", "hub-stat", "hub-title",
        "hub-pinned", "hub-card", "hub-tile", "hub-small", "hub-lead",
        "leave-balance", "leave-dates", "profile-name", "profile-job", "account-section", "task-title", "task-body",
        "status-tile", "status-line", "answer", "answer-panel", "asked", "asked-panel", "record", "record-title",
        "profile-card-name", "profile-card-name-long", "profile-about", "profile-heading", "profile-time",
        "report-title", "report-section", "report-hero", "report-hero-m", "report-plaque", "report-state", "chart-total", "chart-small",
        "joiner-welcome", "joiner-welcome-phone", "joiner-days", "joiner-days-phone", "joiner-days-label", "joiner-lead", "joiner-message-phone",
        "joiner-first-day", "joiner-section", "joiner-section-phone", "joiner-next", "joiner-tile", "joiner-button",
        "joiner-button-s", "joiner-read-title", "joiner-reading", "joiner-moved",
        "template-chip", "form-title", "form-average", "form-answer", "phone-title",
      ],
      radius: ["tag", "control", "popover", "card", "panel", "pill", "glyph", "mark", "simple-dialog", "task-column", "tint", "report", "joiner-hero", "joiner-icon", "canvas-tool", "canvas-bar", "record", "record-tile", "profile-stage", "profile-card", "widget", "waiting-row", "update-row", "ai-box", "record-band", "record-strip"],
      shadow: ["card", "raised", "popover", "dialog", "drag", "focus", "bar", "template-picked", "template-missing", "report", "profile-card", "profile-card-light", "picked", "widget", "deck", "ai-box", "ai-box-open", "edge-tab", "jump", "selection", "hint", "segment", "form-card"],
      "font-weight": ["normal", "medium", "semibold"],
      font: ["sans", "heading", "mono"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
