// Page layout for the certificate, in PDF points, taken from the supplied sample.
// Spacing stays exactly as the sample until the samples need that room, then it
// tightens, and only then does the certificate continue onto further pages.

export const PT_PER_PX = 0.75;
export const SHEET_WIDTH_PX = 793.7;
export const SHEET_HEIGHT_PX = 1122.52;
export const SHEET_GAP_PX = 18;
export const FLOW_TOP = 177.2;
export const CONTINUATION_TOP = 56.7;

const FULL_GAPS = [27, 26.9, 27.26, 26.31];
const MIN_GAP = 8;
const SINGLE_PAGE_LIMIT = 826;
const MULTI_PAGE_LIMIT = 808;
const DEFAULT_ROW = 17.6;

const ESTIMATED_HEIGHTS = {
  details: 106.4,
  head: 17.6,
  method: 88,
  disclaimer: 55.44,
  signoff: 143.75,
};

export function withRowCount(measured, rowCount) {
  const base = measured || { ...ESTIMATED_HEIGHTS, rows: [] };
  return {
    ...base,
    rows: Array.from({ length: rowCount }, (_, index) => base.rows[index] ?? DEFAULT_ROW),
  };
}

function total(values, from = 0, to = values.length) {
  let sum = 0;
  for (let index = from; index < to; index += 1) sum += values[index];
  return sum;
}

export function paginate({ details, head, rows, method, disclaimer, signoff }) {
  const firstTop = FLOW_TOP + details;
  const trailing = method + disclaimer + signoff;
  const body = head + total(rows) + trailing;
  const room = SINGLE_PAGE_LIMIT - firstTop;
  const fullGapTotal = total(FULL_GAPS);
  const minGapTotal = MIN_GAP * FULL_GAPS.length;

  if (body + minGapTotal <= room) {
    const spread = Math.min(1, (room - body - minGapTotal) / (fullGapTotal - minGapTotal));
    return {
      pages: [{ start: 0, end: rows.length, first: true, trailing: true }],
      gaps: FULL_GAPS.map((gap) => MIN_GAP + (gap - MIN_GAP) * spread),
    };
  }

  const pages = [];
  let start = 0;
  let top = firstTop + MIN_GAP;

  while (start < rows.length) {
    let used = top + head;
    let end = start;
    while (end < rows.length && used + rows[end] <= MULTI_PAGE_LIMIT) {
      used += rows[end];
      end += 1;
    }
    if (end === start) end += 1;
    pages.push({ start, end, first: pages.length === 0, trailing: false });
    start = end;
    top = CONTINUATION_TOP;
  }

  const trailingNeed = trailing + MIN_GAP * 3;
  let last = pages[pages.length - 1];
  const lastTop = (page) => (page.first ? firstTop + MIN_GAP : CONTINUATION_TOP);
  let used = lastTop(last) + head + total(rows, last.start, last.end);

  // Keep the sign-off on a page that still shows results, never on its own.
  if (used + trailingNeed > MULTI_PAGE_LIMIT) {
    const carried = last.end - last.start > 1 ? last.end - 1 : last.start;
    const moved = { start: carried, end: last.end, first: false, trailing: false };
    last.end = carried;
    if (last.end === last.start && last.first) moved.first = false;
    pages.push(moved);
    last = moved;
    used = CONTINUATION_TOP + head + total(rows, last.start, last.end);
  }
  last.trailing = true;

  const spare = Math.max(0, MULTI_PAGE_LIMIT - used - trailing - MIN_GAP * 3);
  const laterGaps = FULL_GAPS.slice(1);
  const spread = Math.min(1, spare / (total(laterGaps) - MIN_GAP * 3));
  return {
    pages,
    gaps: [MIN_GAP, ...laterGaps.map((gap) => MIN_GAP + (gap - MIN_GAP) * spread)],
  };
}
