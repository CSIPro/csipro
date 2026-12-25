import { format } from "date-fns";
import { es } from "date-fns/locale";

// The lab is in Hermosillo, Sonora (UTC−7 all year, no daylight saving).
export const LAB_TIME_ZONE = "America/Hermosillo";

// The same instant as a Date whose local fields (day, hour…) read as the
// time in Hermosillo, wherever this runs. Pages are rendered on a server
// whose time zone may differ, so dates are shown as they were in the lab.
// Only for display: compare and sort the original dates.
export const toLabTime = (date: Date | string | number) =>
  new Date(new Date(date).toLocaleString("en-US", { timeZone: LAB_TIME_ZONE }));

// The year to show for a date. A year-only date is a calendar date, not a
// moment: "2014-01-01" saved at midnight UTC is still 2014, though it was
// 2013 in Hermosillo at that instant.
export const displayYear = (date: Date | string | number, yearOnly = false) =>
  yearOnly ? new Date(date).getUTCFullYear() : toLabTime(date).getFullYear();

// date-fns `format`, in Hermosillo time.
export const formatLab = (
  date: Date | string | number,
  pattern: string,
  options?: Parameters<typeof format>[2],
) => format(toLabTime(date), pattern, options);

// "ene 2025", in Hermosillo time.
export const formatLabMonth = (date: Date | string | number) =>
  formatLab(date, "LLL yyyy", { locale: es });

// How many different days (in Hermosillo) the dates fall on. Two sessions on
// the same day count once.
export const countLabDays = (dates: Array<Date | string | number>) =>
  new Set(dates.map((date) => formatLab(date, "yyyy-MM-dd"))).size;

// A short span of days, writing the month and year only where they change:
// "26–28 dic 2026", "28 nov – 2 dic 2026", "30 dic 2026 – 2 ene 2027".
export const formatLabDateRange = (
  start: Date | string | number,
  end: Date | string | number,
  options?: Parameters<typeof format>[2],
) => {
  const [startYear, endYear] = [
    formatLab(start, "yyyy"),
    formatLab(end, "yyyy"),
  ];
  const [startMonth, endMonth] = [formatLab(start, "MM"), formatLab(end, "MM")];
  const last = formatLab(end, "d MMM yyyy", options);

  if (startYear !== endYear) {
    return `${formatLab(start, "d MMM yyyy", options)} – ${last}`;
  }
  if (startMonth !== endMonth) {
    return `${formatLab(start, "d MMM", options)} – ${last}`;
  }
  return `${formatLab(start, "d")}–${last}`;
};
