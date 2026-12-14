import { format } from "date-fns";

// The lab is in Hermosillo, Sonora (UTC−7 all year, no daylight saving).
export const LAB_TIME_ZONE = "America/Hermosillo";

// The same instant as a Date whose local fields (day, hour…) read as the
// time in Hermosillo, wherever this runs. Pages are rendered on a server
// whose time zone may differ, so dates are shown as they were in the lab.
// Only for display: compare and sort the original dates.
export const toLabTime = (date: Date | string | number) =>
  new Date(new Date(date).toLocaleString("en-US", { timeZone: LAB_TIME_ZONE }));

// date-fns `format`, in Hermosillo time.
export const formatLab = (
  date: Date | string | number,
  pattern: string,
  options?: Parameters<typeof format>[2],
) => format(toLabTime(date), pattern, options);
