/** For search: lower case, accents off, so "zur" finds "Zürich". */
export const fold = (text: string): string => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
