import { describe, expect, it } from "vitest";

import { pageWindow } from "./pagination";

describe("pageWindow", () => {
  it("lists every page when there are few", () => {
    expect(pageWindow(2, 5, 1)).toEqual([1, 2, 3, 4, 5]);
  });

  it("keeps the first and last page around the current one", () => {
    expect(pageWindow(6, 12, 1)).toEqual([1, "gap", 5, 6, 7, "gap", 12]);
  });

  it("shows a lone hidden page instead of a gap", () => {
    expect(pageWindow(4, 12, 1)).toEqual([1, 2, 3, 4, 5, "gap", 12]);
  });

  it("stays inside the range at either end", () => {
    expect(pageWindow(1, 12, 1)).toEqual([1, 2, "gap", 12]);
    expect(pageWindow(12, 12, 1)).toEqual([1, "gap", 11, 12]);
  });

  it("can show only the current page between the ends", () => {
    expect(pageWindow(6, 12, 0)).toEqual([1, "gap", 6, "gap", 12]);
    expect(pageWindow(3, 12, 0)).toEqual([1, 2, 3, "gap", 12]);
  });

  it("handles a single page", () => {
    expect(pageWindow(1, 1, 1)).toEqual([1]);
  });
});
