import { afterEach, expect, it, vi } from "vitest";

import { fetchFilteredMembers } from "./members";

afterEach(() => vi.unstubAllGlobals());

it("asks the CMS for every member, without a limit that drops some", async () => {
  const fetchMock = vi.fn(async (_url: string) => Response.json({ docs: [] }));
  vi.stubGlobal("fetch", fetchMock);

  await fetchFilteredMembers({ page: 1, perPage: 12 });

  const url = new URL(fetchMock.mock.calls[0][0]);
  expect(url.searchParams.get("pagination")).toBe("false");
  expect(url.searchParams.has("limit")).toBe(false);
});
