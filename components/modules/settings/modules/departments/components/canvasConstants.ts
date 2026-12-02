/**
 * What the departments page needs of its canvases before they load: kept apart from the node components, which import
 * xyflow, so that the page can load the canvases with `next/dynamic` (HARDENING_PLAN 5.5).
 */
export const COMPANY_NODE_ID = "__company_root__";
/** A block's card height, px. */
export const CARD_H = 96;
