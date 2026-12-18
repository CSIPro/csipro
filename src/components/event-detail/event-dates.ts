import { isFuture, isPast } from "date-fns";
import { es } from "date-fns/locale";

import type { EVENT_STATUS } from "@/components/event-card/event-card";
import { countLabDays, formatLab, formatLabDateRange } from "@/lib/dates";

export type EventStatus = keyof typeof EVENT_STATUS;

// Upcoming until its first date, ongoing between dates, completed after the
// last one: the same rule as the event cards. An event without dates yet is
// still to come.
export const getEventStatus = (dates: Array<Date>): EventStatus => {
  if (dates.length === 0) return "upcoming";
  if (dates.every((date) => isPast(date))) return "completed";
  if (dates.every((date) => isFuture(date))) return "upcoming";
  return "ongoing";
};

// 2 → "2 horas", 1.5 → "1.5 horas", 1 → "1 hora".
export const formatDuration = (hours: number) =>
  `${hours} hora${hours === 1 ? "" : "s"}`;

// When an event happens, in one short line: the date and time of its next
// session, or the span of days when it takes several.
// dates must be sorted, oldest first.
export const formatEventWhen = (dates: Array<Date>, nextDate?: Date) => {
  if (!nextDate) return "Fecha por confirmar";

  const days = countLabDays(dates);
  if (days > 1) {
    const span = formatLabDateRange(dates[0], dates[dates.length - 1], {
      locale: es,
    });
    return `${span} · ${days} días`;
  }

  return `${formatLab(nextDate, "d MMM yyyy", { locale: es })} · ${formatLab(nextDate, "h:mm aaaa", { locale: es })}`;
};
