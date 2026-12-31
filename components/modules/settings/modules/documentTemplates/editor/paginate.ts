/** A4 at the editor's scale: what the printed page is, so what fits here fits there. */
export const PAGE = { width: 794, height: 1123, padTop: 52, padBottom: 52, gap: 24 } as const;

export type MeasuredBlock = {
  /** From the top of the text, as if it ran on without pages. */
  top: number;
  bottom: number;
  /** The text after it starts on a new page. */
  breaksAfter?: boolean;
};

export type Pages = {
  count: number;
  /** The room to leave before a block so that it starts on the next page, by the block's index. */
  spacers: { index: number; height: number }[];
};

/**
 * Splits running text into pages at whole blocks. A block taller than a page stays whole and runs on over the next
 * ones: the printed page cuts it, and there is nothing to move it to here.
 *
 * @param head the height of what stands above the text on the first page
 */
export const paginate = (blocks: MeasuredBlock[], head: number): Pages => {
  const room = PAGE.height - PAGE.padTop - PAGE.padBottom;
  const stride = PAGE.height + PAGE.gap;
  const spacers: Pages["spacers"] = [];
  let shift = 0;
  let page = 0;
  blocks.forEach((block, index) => {
    const pushTo = (start: number) => {
      const height = start * stride - (head + block.top + shift);
      if (height <= 0) return;
      spacers.push({ index, height });
      shift += height;
    };
    const overflows = head + block.bottom + shift > page * stride + room;
    if (index > 0 && (overflows || blocks[index - 1].breaksAfter)) {
      page += 1;
      pushTo(page);
    } else if (index > 0 && page > 0) {
      // After a block taller than a page the text may stand between two pages.
      pushTo(page);
    }
    while (head + block.bottom + shift > page * stride + room) page += 1;
  });
  if (blocks.at(-1)?.breaksAfter) page += 1;
  return { count: page + 1, spacers };
};
