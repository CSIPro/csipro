import { describe, expect, it } from "vitest";

import { formatLab } from "./dates";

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
