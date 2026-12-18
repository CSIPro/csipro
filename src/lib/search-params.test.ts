import { describe, expect, it } from "vitest";

import { firstSearchParams } from "./search-params";

describe("firstSearchParams", () => {
  it("keeps the first value of a repeated param", () => {
    expect(
      firstSearchParams({ estado: ["proximos", "finalizados"], q: "remah" }),
    ).toEqual({ estado: "proximos", q: "remah" });
  });

  it("drops missing values and handles no params", () => {
    expect(firstSearchParams({ q: undefined, tipo: [] })).toEqual({});
    expect(firstSearchParams(undefined)).toEqual({});
  });
});
