import { z } from "zod";

export const Position = z.object({
  id: z.number(),
  nombre: z.string(),
  // Optional: the site may be deployed before the CMS sends it.
  es_liderazgo: z.boolean().nullish(),
});

export type Position = z.infer<typeof Position>;
