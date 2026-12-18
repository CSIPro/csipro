import { z } from "zod";

// The entries of a CMS list that match the schema. The rest are logged and
// skipped, so one bad entry (say, an image without dimensions) doesn't hide
// the whole list.
export const parseEach = <T>(
  label: string,
  items: Array<unknown> | null | undefined,
  schema: { safeParse: (item: unknown) => z.SafeParseReturnType<unknown, T> },
): Array<T> =>
  (items ?? []).flatMap((item, index) => {
    const parsed = schema.safeParse(item);
    if (parsed.success) return [parsed.data];

    const id = (item as { slug?: string } | null)?.slug ?? index + 1;
    const issues = parsed.error.issues.map(
      (issue) => `  ${issue.path.join(".")}: ${issue.message}`,
    );
    console.warn(`CMS: skipping ${label} ${id}\n${issues.join("\n")}`);
    return [];
  });
