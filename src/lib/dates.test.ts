import { es } from "date-fns/locale";
import { describe, expect, it } from "vitest";

import {
  countLabDays,
  displayYear,
  formatLab,
  formatLabDateRange,
} from "./dates";

describe("formatLab", () => {
  it("shows times as they were in Hermosillo", () => {
    // 20:00 UTC is 1:00 p.m. in Hermosillo (UTC−7).
    expect(formatLab("2024-03-12T20:00:00.000Z", "yyyy-MM-dd HH:mm")).toBe(
      "2024-03-12 13:00",
    );
  });

  it("keeps the day when UTC has already moved to the next one", () => {
    expect(formatLab("2023-03-07T03:00:00.000Z", "yyyy-MM-dd HH:mm")).toBe(
      "2023-03-06 20:00",
    );
  });
});

describe("displayYear", () => {
  it("keeps the year of a year-only date saved at midnight UTC", () => {
    expect(displayYear("2014-01-01T00:00:00.000Z", true)).toBe(2014);
    expect(displayYear("2014-01-01T12:00:00.000Z", true)).toBe(2014);
  });

  it("uses the year in Hermosillo for a moment", () => {
    expect(displayYear("2027-01-01T01:00:00.000Z")).toBe(2026);
  });
});

describe("countLabDays", () => {
  it("counts days in Hermosillo, once per day", () => {
    expect(
      countLabDays([
        "2026-12-27T01:00:00.000Z", // 26 dic, 6:00 p.m.
        "2026-12-26T17:00:00.000Z", // 26 dic, 10:00 a.m.
        "2026-12-28T01:00:00.000Z", // 27 dic
      ]),
    ).toBe(2);
  });
});

describe("formatLabDateRange", () => {
  it("writes the month and year once within a month", () => {
    expect(
      formatLabDateRange(
        "2026-12-27T01:00:00.000Z",
        "2026-12-29T01:00:00.000Z",
        { locale: es },
      ),
    ).toBe("26–28 dic 2026");
  });

  it("writes both months across months", () => {
    expect(
      formatLabDateRange(
        "2026-11-29T01:00:00.000Z",
        "2026-12-03T01:00:00.000Z",
        { locale: es },
      ),
    ).toBe("28 nov – 2 dic 2026");
  });

  it("writes both years across years", () => {
    expect(
      formatLabDateRange(
        "2026-12-31T01:00:00.000Z",
        "2027-01-03T01:00:00.000Z",
        { locale: es },
      ),
    ).toBe("30 dic 2026 – 2 ene 2027");
  });
});
