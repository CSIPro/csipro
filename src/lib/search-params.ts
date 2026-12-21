export type RawSearchParams = Record<string, string | string[] | undefined>;

// Next gives an array when a param repeats (`?estado=a&estado=b`). The pages
// treat each param as one string, so keep the first value instead of
// crashing on `.split`.
export const firstSearchParams = (
  params: RawSearchParams | undefined,
): Partial<Record<string, string>> =>
  Object.fromEntries(
    Object.entries(params ?? {}).flatMap(([key, value]) => {
      const first = Array.isArray(value) ? value[0] : value;
      return first === undefined ? [] : [[key, first]];
    }),
  );
