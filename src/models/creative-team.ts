import { z } from "zod";

import { Media } from "./media";

// Only what the creative team page needs from a member.
const TeamMember = z.object({
  id: z.number(),
  nombres: z.string(),
  apellidos: z.string(),
  slug: z.string(),
  // A photo the site can't read just means no photo, not no card.
  foto: Media.nullish().catch(null),
});

// One photo of the arc.
// `id` is the row's own id: the same image can be added twice.
export const CMSCreativeTeamPhoto = z.object({
  id: z.string().nullish(),
  imagen: Media.nullish(),
});

// One team card.
export const CMSCreativeTeamMember = z.object({
  // Null once the member is deleted from the CMS.
  miembro: TeamMember.nullish(),
  puesto: z.string(),
  especialidades: z.array(z.string()).nullish(),
  foto: Media.nullish().catch(null),
  color: z
    .enum(["default", "pink", "orange", "cyan", "lightPurple", "red", "green"])
    .nullish(),
  encuadre: z
    .object({
      zoom: z.number().nullish(),
      x: z.number().nullish(),
      y: z.number().nullish(),
    })
    .nullish(),
});

// The "Equipo creativo" global from the CMS, fetched with depth 2 so each
// member and their photo come populated. Each entry is checked on its own,
// so one the site can't read is skipped instead of hiding all the others.
export const CMSCreativeTeam = z.object({
  fotos: z.array(z.unknown()).nullish(),
  integrantes: z.array(z.unknown()).nullish(),
});

export type CMSCreativeTeam = z.infer<typeof CMSCreativeTeam>;
