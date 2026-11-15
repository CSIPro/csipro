import { ArrowUpRight, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FC } from "react";

import { Chip, ChipLabel } from "@/components/chip/chip";
import { EmptyState } from "@/components/empty-state/empty-state";
import { accentGradient } from "@/constants/accent-colors";
import { CMS_URL, getSmallestImageNotThumbnail } from "@/lib/utils";
import { PopulatedProject } from "@/models/projects";

interface Props {
  participants: PopulatedProject["participantes"];
}

// Who worked on the project: photo, name, their roles in it and, when the CMS
// has one, a note on what they did. Each card opens the member's profile.
export const ProjectTeam: FC<Props> = ({ participants }) => {
  if (participants.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Aún no hay integrantes registrados"
        description="Cuando se sumen personas a este proyecto, aparecerán aquí."
      />
    );
  }

  return (
    <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
      {participants.map(({ id, miembro, roles, descripcion }) => {
        const photo = getSmallestImageNotThumbnail(miembro.foto);

        return (
          <li key={id}>
            <Link
              href={`/miembros/${miembro.slug}`}
              className="group flex h-full gap-4 rounded-2xl border border-primary-light/35 bg-surface/70 p-3 transition duration-200 hover:-translate-y-0.5 hover:border-primary-light/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light md:p-4"
            >
              <div
                className="h-24 w-[4.75rem] shrink-0 rounded-xl p-0.5 md:h-28 md:w-[5.5rem]"
                style={{ background: accentGradient(miembro.id) }}
              >
                <div className="relative size-full overflow-hidden rounded-[10px] bg-surface">
                  <Image
                    src={`${CMS_URL}${photo.url}`}
                    alt={miembro.foto.alt || miembro.short_name}
                    fill
                    unoptimized
                    className="object-cover object-[50%_30%]"
                  />
                </div>
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-2 py-0.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="line-clamp-2 text-base font-semibold leading-tight text-white md:text-lg md:leading-tight">
                    {miembro.short_name}
                  </h3>
                  <ArrowUpRight
                    size={16}
                    aria-hidden
                    className="mt-0.5 shrink-0 text-primary-light transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </div>
                {roles.length > 0 ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {roles.map(({ id: roleId, rol }) => (
                      <li key={roleId}>
                        <Chip background className="px-2.5 py-0.5">
                          <ChipLabel className="text-xs xl:text-xs">
                            {rol.role}
                          </ChipLabel>
                        </Chip>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {descripcion ? (
                  <p className="line-clamp-3 text-sm leading-snug text-white/55">
                    {descripcion}
                  </p>
                ) : null}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
