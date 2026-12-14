import { isFuture, isPast } from "date-fns";

import { EVENT_STATUS } from "@/components/event-card/event-card";

export type EventStatus = keyof typeof EVENT_STATUS;

// Upcoming until its first date, ongoing between dates, completed after the
// last one: the same rule as the event cards.
export const getEventStatus = (dates: Array<Date>): EventStatus => {
  if (dates.every((date) => isPast(date))) return "completed";
  if (dates.every((date) => isFuture(date))) return "upcoming";
  return "ongoing";
};

// 2 → "2 horas", 1.5 → "1.5 horas", 1 → "1 hora".
export const formatDuration = (hours: number) =>
  `${hours} hora${hours === 1 ? "" : "s"}`;
