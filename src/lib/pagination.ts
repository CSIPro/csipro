// The page numbers a pagination bar shows: the first and last page, the
// current one and `siblings` pages on each side of it. Hidden runs become
// "gap", except a run of one page, which is shown (a gap would take as much
// room as the number). pageWindow(6, 12, 1) → [1, "gap", 5, 6, 7, "gap", 12].
export const pageWindow = (
  current: number,
  total: number,
  siblings: number,
): Array<number | "gap"> => {
  const shown = new Set([1, total]);
  for (let page = current - siblings; page <= current + siblings; page++) {
    if (page >= 1 && page <= total) shown.add(page);
  }

  const pages = Array.from(shown).sort((a, b) => a - b);
  return pages.flatMap((page, index) => {
    const previous = pages[index - 1];
    if (previous === undefined || page - previous === 1) return [page];
    if (page - previous === 2) return [previous + 1, page];
    return ["gap" as const, page];
  });
};
