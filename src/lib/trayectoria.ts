import { differenceInCalendarMonths, differenceInMonths } from "date-fns";

import type { PopulatedMember } from "@/models/members";

import { formatLab, formatLabMonth, toLabTime } from "./dates";

type RawPeriod = NonNullable<PopulatedMember["trayectoria"]>[number];
type MemberHistory = Pick<PopulatedMember, "estado" | "trayectoria">;
type MemberDates = Pick<PopulatedMember, "fecha_entrada" | "fecha_salida">;

export interface CargoPeriod {
  id: string;
  cargo: string;
  isLeadership: boolean;
  start: string | null;
  end: string | null;
  /** They hold it now. An open period of someone who left is not current. */
  isCurrent: boolean;
}

const time = (date: string | null, missing: number) =>
  date ? new Date(date).getTime() : missing;

// The member's cargos, oldest first whatever order the CMS has them in. Only
// the oldest may lack a start, and only the latest may lack an end.
export const getCargoPeriods = ({
  estado,
  trayectoria,
}: MemberHistory): Array<CargoPeriod> => {
  const byDate = (a: RawPeriod, b: RawPeriod) => {
    const [endA, endB] = [
      time(a.fecha_fin, Infinity),
      time(b.fecha_fin, Infinity),
    ];
    if (endA !== endB) return endA < endB ? -1 : 1;
    const [startA, startB] = [
      time(a.fecha_inicio, -Infinity),
      time(b.fecha_inicio, -Infinity),
    ];
    if (startA === startB) return 0;
    return startA < startB ? -1 : 1;
  };

  return [...(trayectoria ?? [])].sort(byDate).map((period, index) => ({
    id: period.id ?? String(index),
    cargo: period.cargo.nombre,
    isLeadership: Boolean(period.cargo.es_liderazgo),
    start: period.fecha_inicio,
    end: period.fecha_fin,
    isCurrent: !period.fecha_fin && estado === "activo",
  }));
};

// "ene 2023 – ene 2025", "ene 2025 – hoy", "Hasta ene 2022"…
export const formatPeriodRange = ({ start, end, isCurrent }: CargoPeriod) => {
  if (start && end) {
    const [from, to] = [formatLabMonth(start), formatLabMonth(end)];
    return from === to ? from : `${from} – ${to}`;
  }
  if (start) {
    return isCurrent
      ? `${formatLabMonth(start)} – hoy`
      : `Inició en ${formatLabMonth(start)}`;
  }
  if (end) return `Hasta ${formatLabMonth(end)}`;
  return isCurrent ? "Cargo actual" : "Sin fechas";
};

// "1 año y 5 meses", or null when a date it needs is unknown.
export const formatPeriodDuration = (
  { start, end, isCurrent }: CargoPeriod,
  now = new Date(),
) => {
  if (!start || (!end && !isCurrent)) return null;

  const total = differenceInMonths(toLabTime(end ?? now), toLabTime(start));
  if (total < 1) return "Menos de un mes";

  const years = Math.floor(total / 12);
  const months = total % 12;
  return [
    years > 0 && `${years} ${years === 1 ? "año" : "años"}`,
    months > 0 && `${months} ${months === 1 ? "mes" : "meses"}`,
  ]
    .filter(Boolean)
    .join(" y ");
};

// Whether a member's only cargo spans their whole time in the lab, so their
// join and exit dates already say when they held it.
export const spansMembership = (
  { start, end }: CargoPeriod,
  { fecha_entrada, fecha_salida }: MemberDates,
) => {
  const sameMonth = (date: string, other: string | null) =>
    other !== null && formatLabMonth(date) === formatLabMonth(other);

  return (
    (!start || sameMonth(start, fecha_entrada)) &&
    (!end || sameMonth(end, fecha_salida))
  );
};

const formatYears = ({ start, end }: CargoPeriod) => {
  const from = start && formatLab(start, "yyyy");
  const to = end && formatLab(end, "yyyy");
  if (from && to) return from === to ? from : `${from}–${to}`;
  return to ? `hasta ${to}` : null;
};

export interface Leadership {
  isCurrent: boolean;
  cargo: string;
  /** "desde 2025", "2023–2025", "2 periodos"… Null when no date is known. */
  detail: string | null;
}

// When the last of these periods' unbroken run began: a cargo that starts the
// month the previous one ends, or the next, continues it. Null if unknown.
const getRunStart = (periods: Array<CargoPeriod>) => {
  let { start } = periods[periods.length - 1];
  for (let index = periods.length - 2; index >= 0 && start; index--) {
    const { end, start: previousStart } = periods[index];
    if (!end) break;
    if (differenceInCalendarMonths(toLabTime(start), toLabTime(end)) > 1) break;
    start = previousStart;
  }
  return start;
};

// What the member's card says about their time leading the lab: the cargo
// they lead with now or, for former leaders, the last one they led with.
export const getLeadership = (member: MemberHistory): Leadership | null => {
  const led = getCargoPeriods(member).filter((period) => period.isLeadership);
  const last = led[led.length - 1];
  if (!last) return null;

  const { cargo, isCurrent } = last;
  if (isCurrent) {
    const start = getRunStart(led);
    return {
      isCurrent,
      cargo,
      detail: start ? `desde ${formatLab(start, "yyyy")}` : null,
    };
  }

  const times = led.filter((period) => period.cargo === cargo).length;
  return {
    isCurrent,
    cargo,
    detail: times > 1 ? `${times} periodos` : formatYears(last),
  };
};
