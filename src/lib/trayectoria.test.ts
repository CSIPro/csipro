import { describe, expect, it } from "vitest";

import {
  formatPeriodDuration,
  formatPeriodRange,
  getCargoPeriods,
  getLeadership,
  spansMembership,
} from "./trayectoria";

// The CMS saves months as day 1 at 12:00 UTC.
const date = (month: string | null) => month && `${month}-01T12:00:00.000Z`;
const period = (
  nombre: string,
  inicio: string | null,
  fin: string | null,
  es_liderazgo: boolean | null = false,
) => ({
  id: `${nombre}-${inicio}`,
  cargo: { id: 1, nombre, es_liderazgo },
  fecha_inicio: date(inicio),
  fecha_fin: date(fin),
});
const active = (...trayectoria: Array<ReturnType<typeof period>>) => ({
  estado: "activo" as const,
  trayectoria,
});
const graduated = (...trayectoria: Array<ReturnType<typeof period>>) => ({
  estado: "egresado" as const,
  trayectoria,
});

describe("getCargoPeriods", () => {
  it("is empty when the CMS doesn't send the history yet", () => {
    expect(getCargoPeriods({ estado: "activo" })).toEqual([]);
    expect(getCargoPeriods({ estado: "activo", trayectoria: null })).toEqual(
      [],
    );
  });

  it("sorts oldest first, with an unknown start first and the open one last", () => {
    const periods = getCargoPeriods(
      active(
        period("Actual", "2023-01", null),
        period("Primero", null, "2022-01"),
        period("Segundo", "2022-01", "2023-01"),
      ),
    );
    expect(periods.map(({ cargo }) => cargo)).toEqual([
      "Primero",
      "Segundo",
      "Actual",
    ]);
    expect(periods.map(({ isCurrent }) => isCurrent)).toEqual([
      false,
      false,
      true,
    ]);
  });
});

describe("formatPeriodRange and formatPeriodDuration", () => {
  const now = new Date("2026-12-24T18:00:00.000Z");
  const describePeriod = (member: Parameters<typeof getCargoPeriods>[0]) => {
    const [first] = getCargoPeriods(member);
    return [formatPeriodRange(first), formatPeriodDuration(first, now)];
  };

  it("shows a finished period", () => {
    expect(
      describePeriod(active(period("Miembro", "2021-08", "2023-01"))),
    ).toEqual(["ago 2021 – ene 2023", "1 año y 5 meses"]);
  });

  it("counts the current period up to today", () => {
    expect(describePeriod(active(period("Miembro", "2025-01", null)))).toEqual([
      "ene 2025 – hoy",
      "1 año y 11 meses",
    ]);
  });

  it("shows a period that starts and ends in the same month", () => {
    expect(
      describePeriod(active(period("Miembro", "2023-01", "2023-01"))),
    ).toEqual(["ene 2023", "Menos de un mes"]);
  });

  it("has no duration without a start", () => {
    expect(describePeriod(active(period("Miembro", null, "2022-01")))).toEqual([
      "Hasta ene 2022",
      null,
    ]);
  });

  it("doesn't say 'hoy' for someone who left without an end date", () => {
    expect(
      describePeriod(graduated(period("Miembro", "2019-01", null))),
    ).toEqual(["Inició en ene 2019", null]);
  });
});

describe("spansMembership", () => {
  const spans = (
    inicio: string | null,
    fin: string | null,
    entrada: string | null,
    salida: string | null = null,
  ) =>
    spansMembership(
      getCargoPeriods(active(period("Miembro", inicio, fin)))[0],
      { fecha_entrada: date(entrada), fecha_salida: date(salida) },
    );

  it("is true when the cargo's dates add nothing to the member's", () => {
    expect(spans("2021-08", null, "2021-08")).toBe(true);
    expect(spans("2021-08", "2023-01", "2021-08", "2023-01")).toBe(true);
    expect(spans(null, null, null)).toBe(true);
  });

  it("is false when they differ or the member's are missing", () => {
    expect(spans("2023-01", null, "2021-08")).toBe(false);
    expect(spans("2021-08", "2023-01", "2021-08")).toBe(false);
    expect(spans("2021-08", null, null)).toBe(false);
  });
});

describe("getLeadership", () => {
  it("is null for members who never led, or without data", () => {
    expect(
      getLeadership(active(period("Miembro", "2022-01", null))),
    ).toBeNull();
    expect(
      getLeadership(active(period("Miembro", "2022-01", null, null))),
    ).toBeNull();
    expect(getLeadership({ estado: "activo" })).toBeNull();
  });

  it("counts back-to-back leadership cargos as one run", () => {
    expect(
      getLeadership(
        active(
          period("Vicepresidente", "2023-01", "2024-12", true),
          period("Presidente", "2025-01", null, true),
        ),
      ),
    ).toEqual({ isCurrent: true, cargo: "Presidente", detail: "desde 2023" });
    expect(
      getLeadership(
        active(
          period("Vicepresidente", null, "2025-01", true),
          period("Presidente", "2025-01", null, true),
        ),
      )?.detail,
    ).toBeNull();
  });

  it("starts over when a current leader had stopped leading", () => {
    expect(
      getLeadership(
        active(
          period("Vicepresidente", "2020-01", "2021-01", true),
          period("Miembro", "2021-01", "2025-01"),
          period("Presidente", "2025-01", null, true),
        ),
      ),
    ).toEqual({ isCurrent: true, cargo: "Presidente", detail: "desde 2025" });
  });

  it("finds a former leader who is still active", () => {
    expect(
      getLeadership(
        active(
          period("Presidente", "2023-01", "2025-01", true),
          period("Miembro", "2025-01", null),
        ),
      ),
    ).toEqual({ isCurrent: false, cargo: "Presidente", detail: "2023–2025" });
  });

  it("counts periods only when they were in the same cargo", () => {
    const first = period("Presidente", "2020-01", "2021-01", true);
    const last = period("Presidente", "2023-01", "2023-08", true);
    expect(getLeadership(graduated(first, last))?.detail).toBe("2 periodos");
    expect(
      getLeadership(
        graduated(period("Vicepresidente", "2020-01", "2021-01", true), last),
      )?.detail,
    ).toBe("2023");
  });

  it("treats a leader who left without an end date as a former one", () => {
    expect(
      getLeadership(graduated(period("Presidente", "2019-01", null, true))),
    ).toEqual({ isCurrent: false, cargo: "Presidente", detail: null });
  });
});
