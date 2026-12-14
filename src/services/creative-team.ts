import { z } from "zod";

import { ArcPhoto } from "@/components/arc-carousel/arc-carousel";
import { CreativeTeamMember } from "@/components/creative-team-card/creative-team-card";
import {
  FALLBACK_CREATIVE_TEAM,
  FALLBACK_TEAM_PHOTOS,
} from "@/constants/creative-team";
import { API_URL, pickImageUrl } from "@/lib/utils";
import {
  CMSCreativeTeam,
  CMSCreativeTeamMember,
  CMSCreativeTeamPhoto,
} from "@/models/creative-team";

export interface CreativeTeam {
  photos: Array<ArcPhoto>;
  members: Array<CreativeTeamMember & { key: string }>;
}

// The "Equipo creativo" global, or null when the CMS doesn't have it yet or
// can't be reached.
const fetchCMSCreativeTeam = async (): Promise<CMSCreativeTeam | null> => {
  try {
    const res = await fetch(`${API_URL}/globals/equipo-creativo?depth=2`, {
      next: { revalidate: process.env.NODE_ENV === "development" ? 0 : 600 },
    });
    if (!res.ok) return null;

    const parsed = CMSCreativeTeam.safeParse(await res.json());
    if (!parsed.success) {
      console.warn("Equipo creativo: unexpected CMS response", parsed.error);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
};

// The entries of a list that match the schema. The rest are logged and
// skipped, so one bad entry (say, an image without dimensions) doesn't hide
// the whole list.
const parseEach = <T>(
  label: string,
  items: Array<unknown> | null | undefined,
  schema: { safeParse: (item: unknown) => z.SafeParseReturnType<unknown, T> },
): Array<T> =>
  (items ?? []).flatMap((item, index) => {
    const parsed = schema.safeParse(item);
    if (parsed.success) return [parsed.data];
    console.warn(
      `Equipo creativo: skipping ${label} ${index + 1}`,
      parsed.error,
    );
    return [];
  });

// The page's photo arc and team cards from the CMS. Each part falls back to
// the hand-written one until the CMS has at least one entry for it, so the
// page never shows up empty.
export const fetchCreativeTeam = async (): Promise<CreativeTeam> => {
  const cms = await fetchCMSCreativeTeam();

  const photos: Array<ArcPhoto> = parseEach(
    "foto",
    cms?.fotos,
    CMSCreativeTeamPhoto,
  ).flatMap(({ imagen }) =>
    imagen
      ? [
          {
            name: `media-${imagen.id}`,
            src: pickImageUrl(imagen, ["medium", "large"]),
            alt: imagen.alt,
            width: imagen.width,
            height: imagen.height,
          },
        ]
      : [],
  );

  const members = parseEach(
    "integrante",
    cms?.integrantes,
    CMSCreativeTeamMember,
  ).flatMap((integrante) => {
    const { miembro } = integrante;
    if (!miembro) return [];
    const name = `${miembro.nombres} ${miembro.apellidos}`;
    const photo = integrante.foto ?? miembro.foto;

    return [
      {
        key: `miembro-${miembro.id}`,
        name,
        slug: miembro.slug,
        period: integrante.puesto,
        specialties: integrante.especialidades ?? [],
        photoUrl: photo ? pickImageUrl(photo, ["medium", "large"]) : undefined,
        alt: photo?.alt || name,
        variant: integrante.color ?? "default",
        framing: {
          zoom: integrante.encuadre?.zoom ?? undefined,
          x: integrante.encuadre?.x ?? undefined,
          y: integrante.encuadre?.y ?? undefined,
        },
      },
    ];
  });

  return {
    photos: photos.length > 0 ? photos : FALLBACK_TEAM_PHOTOS,
    members:
      members.length > 0
        ? members
        : FALLBACK_CREATIVE_TEAM.map((member) => ({
            ...member,
            key: member.fileName ?? member.name,
          })),
  };
};
