let rowSeq = 0;
/** A key for a row that lives only in the draft. */
export const rowKey = (): string => `row-${++rowSeq}`;
