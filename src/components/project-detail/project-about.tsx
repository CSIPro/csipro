import {
  ArrowUpRight,
  BookOpen,
  Github,
  Globe,
  Layers,
  LayoutGrid,
  Link2,
  LucideIcon,
  MonitorPlay,
} from "lucide-react";
import Link from "next/link";
import { FC } from "react";

import { MissingValue } from "@/components/empty-state/empty-state";
import { UnderConstruction } from "@/components/empty-state/under-construction";
import { InfoCard } from "@/components/info-card/info-card";
import { RichText } from "@/components/rich-text/rich-text";
import { MonoTechChip } from "@/components/tech-chip/mono-tech-chip";
import { cn } from "@/lib/utils";
import { PopulatedProject, ProjectLink } from "@/models/projects";

// How each kind of link is named and drawn, in the order they're listed.
const LINK_TYPES: Record<
  ProjectLink["type"],
  { label: string; icon: LucideIcon }
> = {
  website: { label: "Sitio web", icon: Globe },
  application: { label: "Aplicación", icon: LayoutGrid },
  demo: { label: "Demo", icon: MonitorPlay },
  repository: { label: "Repositorio", icon: Github },
  docs: { label: "Documentación", icon: BookOpen },
  other: { label: "Otro", icon: Link2 },
};
const LINK_ORDER = Object.keys(LINK_TYPES) as Array<ProjectLink["type"]>;

interface Props {
  project: PopulatedProject;
}

// The project's story on the left, with its technologies and links beside it.
export const ProjectAbout: FC<Props> = ({ project }) => {
  const links = [...project.links].sort(
    (a, b) => LINK_ORDER.indexOf(a.type) - LINK_ORDER.indexOf(b.type),
  );

  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-start px-6 sm:px-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-12 lg:px-12",
        // Without text, the placeholder sits with the cards as one stack.
        project.descripcion ? "gap-10" : "gap-4",
      )}
    >
      <div className="w-full max-lg:mx-auto max-lg:max-w-2xl">
        {project.descripcion ? (
          <RichText
            // @ts-expect-error The Lexical output structure isn't typed in the model
            data={project.descripcion}
            compact
            className={cn(
              "max-w-prose space-y-4 text-pretty text-base leading-relaxed text-white/65",
              // The opening heading reads as the introduction.
              "[&>h3:first-child]:text-xl [&>h3:first-child]:leading-snug [&>h3:first-child]:text-white md:[&>h3:first-child]:text-2xl",
              // Later headings get a short purple rule to mark each part.
              "[&>h3:not(:first-child)]:flex [&>h3:not(:first-child)]:items-center [&>h3:not(:first-child)]:gap-3 [&>h3:not(:first-child)]:pt-4 [&>h3:not(:first-child)]:text-lg [&>h3:not(:first-child)]:text-white",
              "[&>h3:not(:first-child)]:before:block [&>h3:not(:first-child)]:before:h-0.5 [&>h3:not(:first-child)]:before:w-5 [&>h3:not(:first-child)]:before:rounded-full [&>h3:not(:first-child)]:before:bg-primary-light [&>h3:not(:first-child)]:before:content-['']",
              // The headings already separate the parts.
              "[&>hr]:hidden",
              "[&_li]:marker:text-primary-light [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5",
              // Key words become small points of brand color.
              "[&_strong]:font-semibold [&_strong]:text-primary-light",
            )}
          />
        ) : (
          <UnderConstruction
            title="Descripción en construcción"
            description="El equipo está preparando la historia de este proyecto. Mientras, revisa sus tecnologías y enlaces."
          />
        )}
      </div>

      {/* Stays in view while the description scrolls past. */}
      <div className="flex flex-col gap-4 lg:sticky lg:top-24">
        <InfoCard icon={Layers} label="Tecnologías">
          {project.tecnologias.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {project.tecnologias.map(({ id, tecnologia }) => (
                <li key={id}>
                  <MonoTechChip
                    name={tecnologia.nombre}
                    logoUrl={tecnologia.logo_monocromatico.url}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <MissingValue>Sin tecnologías registradas</MissingValue>
          )}
        </InfoCard>

        <InfoCard icon={Link2} label="Enlaces">
          {links.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {links.map((link) => {
                const { label, icon: Icon } = LINK_TYPES[link.type];

                return (
                  <li key={link.id}>
                    <Link
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-3 rounded-xl border border-primary-light/20 bg-primary/10 px-3 py-2.5 transition-colors hover:border-primary-light/60 hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light"
                    >
                      <Icon
                        size={18}
                        aria-hidden
                        className="shrink-0 text-primary-light"
                      />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-xs text-white/45">{label}</span>
                        <span className="truncate text-sm font-medium text-white">
                          {link.label}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={16}
                        aria-hidden
                        className="shrink-0 text-primary-light transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <MissingValue>Sin enlaces por ahora</MissingValue>
          )}
        </InfoCard>
      </div>
    </div>
  );
};
