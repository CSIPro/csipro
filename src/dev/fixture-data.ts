// The fixture standing in for a CMS response, when the dev data toggle picks
// one. Always null outside `next dev`: the check on NODE_ENV is replaced at
// build time, so production builds drop the fixtures entirely.

import type { FixtureKey } from "./fixtures";

export const FIXTURE_HEADER = "x-csipro-fixture";

export const devFixture = async (key: FixtureKey): Promise<unknown> => {
  if (process.env.NODE_ENV !== "development") return null;

  const { headers } = await import("next/headers");
  const set = headers().get(FIXTURE_HEADER);
  if (!set) return null;

  const { FIXTURES, FIXTURE_SETS } = await import("./fixtures");
  if (!(FIXTURE_SETS as ReadonlyArray<string>).includes(set)) return null;

  return FIXTURES[set as keyof typeof FIXTURES][key];
};
