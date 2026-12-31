// Work periods. Both the first and the last month count, the same as on LinkedIn: June to October is 5 months.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function index(month) {
  const m = /^(\d{4})-(\d\d)/.exec(month || "");
  return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
}

function span(job, now) {
  const start = index(job.startDate);
  const today = now.getUTCFullYear() * 12 + now.getUTCMonth();
  const end = job.isCurrent || !job.endDate ? today : index(job.endDate);
  return start === null || end === null || end < start ? null : [start, end];
}

export function words(months) {
  const y = Math.floor(months / 12), m = months % 12;
  const part = (n, word) => (n ? `${n} ${word}${n === 1 ? "" : "s"}` : "");
  return [part(y, "year"), part(m, "month")].filter(Boolean).join(" ") || "0 months";
}

/** All work together. Two jobs in the same month count once. */
export function totalMonths(jobs = [], now = new Date()) {
  const seen = new Set();
  for (const job of jobs) {
    const s = span(job, now);
    if (s) for (let i = s[0]; i <= s[1]; i++) seen.add(i);
  }
  return seen.size;
}

/** "2026-04" → "Apr 2026". Made from the text itself, so no time zone can move it to another month. */
export function monthText(value) {
  const i = index(value);
  return i === null ? "" : `${MONTHS[i % 12]} ${Math.floor(i / 12)}`;
}

export function period(job, now = new Date()) {
  const s = span(job, now);
  const open = job.isCurrent || !job.endDate;
  return {
    dates: [monthText(job.startDate), open ? "Present" : monthText(job.endDate)].filter(Boolean).join(" – "),
    length: s ? words(s[1] - s[0] + 1) : "",
    open,
  };
}
