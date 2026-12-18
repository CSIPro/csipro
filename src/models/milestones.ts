import { z } from "zod";

import { createResponseSchema } from "./cms-response";
import { Media } from "./media";

// A "hito" from the CMS: a moment in the lab's history that isn't a project
// or an event, shown in the /nosotros timeline.
export const CMSMilestone = z.object({
  id: z.number(),
  titulo: z.string(),
  tipo: z.enum(["fundacion", "generacion", "logro"]),
  fecha: z.string(),
  solo_anio: z.boolean().nullish(),
  descripcion: z.string(),
  imagen: Media.nullish(),
  enlace: z.string().nullish(),
});

export type CMSMilestone = z.infer<typeof CMSMilestone>;

export const PaginatedMilestonesResponse = createResponseSchema(CMSMilestone);
