import { describe, expect, it } from "vitest";

import {
  hasText,
  initials,
  initialsFromParts,
  splitPeriod,
  tidyName,
} from "./text";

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

describe("initials", () => {
  it("takes the first and last names' initials", () => {
    expect(initials("Aleksandra Wiśniewska")).toBe("AW");
    expect(initials("  Sam   Lee ")).toBe("SL");
    expect(initials("dana")).toBe("D");
  });

  it("skips generational suffixes", () => {
    expect(initials("Christopher Montgomery III")).toBe("CM");
  });

  it("keeps accents and emoji whole", () => {
    expect(initials("Ólafur Ólafsson")).toBe("ÓÓ");
    expect(initials("👩🏽‍💻 Priya")).toBe("👩🏽‍💻P");
  });

  it("is empty for an empty name", () => {
    expect(initials("   ")).toBe("");
  });
});

describe("initialsFromParts", () => {
  it("takes the first given name and the first surname", () => {
    expect(initialsFromParts("Luis Ernesto", "Hernández López")).toBe("LH");
    expect(initialsFromParts("María José", "de la Cruz y Fernández")).toBe(
      "MD",
    );
  });

  it("ignores stray spaces", () => {
    expect(initialsFromParts(" Ángel", "Valenzuela ")).toBe("ÁV");
    expect(initialsFromParts("Jo", "  ")).toBe("J");
  });
});

describe("tidyName", () => {
  it("joins the parts with single spaces", () => {
    expect(tidyName(" Ángel", "Valenzuela  Echeverría ")).toBe(
      "Ángel Valenzuela Echeverría",
    );
  });
});

describe("splitPeriod", () => {
  it.each([
    ["Presidente 2023–2025", "Presidente", "2023–2025"],
    ["Presidenta 2025", "Presidenta", "2025"],
    ["Vicepresidente (2024 - 2025)", "Vicepresidente", "2024 - 2025"],
    ["Coordinadora de Diseño, 2024-26", "Coordinadora de Diseño", "2024-26"],
    ["Miembro 2025–actualidad", "Miembro", "2025–actualidad"],
    ["Miembro", "Miembro", ""],
    ["2023–2025", "", "2023–2025"],
    // Years that aren't at the end belong to the position.
    ["Líder 2024 de Diseño", "Líder 2024 de Diseño", ""],
  ])("splits %j", (text, position, years) => {
    expect(splitPeriod(text)).toEqual({ position, years });
  });
});
