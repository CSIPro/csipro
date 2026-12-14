import { z } from "zod";

import { Media } from "./media";

// Only what the creative team page needs from a member.
const TeamMember = z.object({
  id: z.number(),
  nombres: z.string(),
  apellidos: z.string(),
  slug: z.string(),
  foto: Media.nullish(),
});

// The "Equipo creativo" global from the CMS, fetched with depth 2 so each
// member and their photo come populated.
export const CMSCreativeTeam = z.object({
  fotos: z.array(z.object({ imagen: Media.nullish() })).nullish(),
  integrantes: z
    .array(
      z.object({
        // Null once the member is deleted from the CMS.
        miembro: TeamMember.nullish(),
        puesto: z.string(),
        especialidades: z.array(z.string()).nullish(),
        foto: Media.nullish(),
        color: z
          .enum([
            "default",
            "pink",
            "orange",
            "cyan",
            "lightPurple",
            "red",
            "green",
          ])
          .nullish(),
        encuadre: z
          .object({
            zoom: z.number().nullish(),
            x: z.number().nullish(),
            y: z.number().nullish(),
          })
          .nullish(),
      }),
    )
    .nullish(),
});

export type CMSCreativeTeam = z.infer<typeof CMSCreativeTeam>;
