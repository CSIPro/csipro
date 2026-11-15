import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  CalendarDays,
  ExternalLink,
  Github,
  Globe,
  Layers,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FC } from "react";

import { Chip, ChipIcon, ChipLabel } from "@/components/chip/chip";
import { CsiproLogo } from "@/components/socials/logos/csipro-logo";
import { Button } from "@/components/ui/button";
import { CMS_URL, cn, getSmallestImageNotThumbnail } from "@/lib/utils";
import { PopulatedProject, ProjectStatus } from "@/models/projects";

const STATUS = {
  Activo: { label: "En proceso", variant: "blue" },
  Inactivo: { label: "En pausa", variant: "orange" },
  Finalizado: { label: "Finalizado", variant: "purple" },
} as const;

export const ProjectStatusChip: FC<{
  status: ProjectStatus;
  className?: string;
}> = ({ status, className }) => {
  const { label, variant } = STATUS[status];

  return (
    <Chip variant={variant} background className={className}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      <ChipLabel className="text-sm">{label}</ChipLabel>
    </Chip>
  );
};

const monthYear = (date: string) =>
  format(new Date(date), "LLL yyyy", { locale: es });

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

interface Props {
  project: PopulatedProject;
}

// The project's main image as a contained banner, with its name and key facts
// over a dark fade at the bottom so the text always reads.
export const ProjectHero: FC<Props> = ({ project }) => {
  const image = project.imagen_principal;
  const logo = project.logo
    ? (getSmallestImageNotThumbnail(project.logo) ?? project.logo)
    : null;

  const period = project.fecha_termino
    ? `${monthYear(project.fecha_inicio)} – ${monthYear(project.fecha_termino)}`
    : `Desde ${monthYear(project.fecha_inicio)}`;

  const facts = [
    { icon: CalendarDays, label: period },
    project.participantes.length > 0 && {
      icon: Users,
      label: plural(project.participantes.length, "integrante"),
    },
    // On phones the technologies section is right below, so skip it here.
    project.tecnologias.length > 0 && {
      icon: Layers,
      label: plural(project.tecnologias.length, "tecnología"),
      desktopOnly: true,
    },
  ].filter(Boolean) as Array<{
    icon: typeof Users;
    label: string;
    desktopOnly?: boolean;
  }>;

  const website = project.links.find((link) => link.type === "website");
  const repository = project.links.find((link) => link.type === "repository");

  return (
    <div className="relative mx-auto w-full max-w-6xl px-6 pb-6 pt-6 sm:px-10 lg:px-12 lg:pb-8 lg:pt-10">
      <div className="relative h-[22rem] overflow-hidden rounded-2xl border border-primary-light/35 bg-surface sm:h-[24rem] lg:h-[30rem]">
        <picture>
          {image.sizes?.hero?.url ? (
            <source
              srcSet={`${CMS_URL}${image.sizes.hero.url}`}
              type={image.sizes.hero.mimeType ?? "image/webp"}
              media="(min-width: 1200px)"
            />
          ) : null}
          {image.sizes?.large?.url ? (
            <source
              srcSet={`${CMS_URL}${image.sizes.large.url}`}
              type={image.sizes.large.mimeType ?? "image/webp"}
              media="(min-width: 768px)"
            />
          ) : null}
          {image.sizes?.medium?.url ? (
            <source
              srcSet={`${CMS_URL}${image.sizes.medium.url}`}
              type={image.sizes.medium.mimeType ?? "image/webp"}
              media="(max-width: 767px)"
            />
          ) : null}
          <Image
            src={`${CMS_URL}${image.url}`}
            alt={image.alt}
            width={1400}
            height={1000}
            priority
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="absolute inset-0 size-full object-cover"
          />
        </picture>
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-background from-20% via-background/70 via-45% to-background/5"
        />

        <ProjectStatusChip
          status={project.estado}
          // A solid backdrop keeps the chip readable over bright photos.
          className="absolute right-4 top-4 bg-background/85 backdrop-blur lg:right-6 lg:top-6"
        />

        <div
          className={cn(
            "absolute inset-x-4 bottom-4 flex flex-col gap-3 lg:inset-x-8 lg:bottom-8 lg:flex-row lg:items-center lg:gap-6",
            // Room for the link buttons, which sit at the bottom right.
            (website || repository) && "lg:pr-80",
          )}
        >
          <div
            className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary p-1.5 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.8)] ring-1 ring-white/15 lg:size-20 lg:p-2"
            style={{ backgroundColor: project.color ?? undefined }}
          >
            {logo ? (
              <Image
                src={`${CMS_URL}${logo.url}`}
                alt={project.logo!.alt}
                width={80}
                height={80}
                className="size-full object-contain"
              />
            ) : (
              <CsiproLogo className="size-full" />
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-2 lg:gap-3">
            <h1 className="text-balance text-3xl font-bold leading-tight md:text-4xl lg:text-5xl">
              {project.nombre}
            </h1>
            {project.subtitulo ? (
              <p className="-mt-1 text-sm text-white/75 md:text-lg">
                {project.subtitulo}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              {facts.map(({ icon: Icon, label, desktopOnly }) => (
                <Chip
                  key={label}
                  background
                  className={cn(desktopOnly && "hidden lg:flex")}
                >
                  <ChipIcon>
                    <Icon size={16} aria-hidden />
                  </ChipIcon>
                  <ChipLabel className="text-xs md:text-sm">{label}</ChipLabel>
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </div>

      {website || repository ? (
        <div className="mt-3 flex gap-3 lg:absolute lg:bottom-16 lg:right-20 lg:mt-0">
          {website ? (
            <Button asChild className="flex-1 gap-2 rounded-xl lg:flex-none">
              <Link
                href={website.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Globe size={18} aria-hidden />
                Ver sitio
              </Link>
            </Button>
          ) : null}
          {repository ? (
            <Button
              asChild
              variant="outline"
              className="flex-1 gap-2 rounded-xl border border-primary-light/50 bg-primary/10 font-medium text-primary-light hover:border-primary-light hover:bg-primary/20 hover:text-white lg:flex-none"
            >
              <Link
                href={repository.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github size={18} aria-hidden />
                Repositorio
                <ExternalLink size={14} aria-hidden />
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
