import { describe, expect, it } from "vitest";

import { hasText } from "./text";

describe("hasText", () => {
  it("accepts real text", () => {
    expect(hasText("Data Scientist & AI Engineer")).toBe(true);
    expect(hasText(" Líder ")).toBe(true);
  });

  it("treats empty values and placeholder dashes as missing", () => {
    for (const value of [null, undefined, "", "   ", "-", " — ", "--", "."]) {
      expect(hasText(value)).toBe(false);
    }
  });
});
