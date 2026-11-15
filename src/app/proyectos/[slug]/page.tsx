import { notFound } from "next/navigation";

import { UnderConstruction } from "@/components/empty-state/under-construction";
import { Navbar } from "@/components/navbar/navbar";
import { ProjectAbout } from "@/components/project-detail/project-about";
import { ProjectGallery } from "@/components/project-detail/project-gallery";
import { ProjectHero } from "@/components/project-detail/project-hero";
import { ProjectTeam } from "@/components/project-detail/project-team";
import { extractPlainText } from "@/components/rich-text/converters/plaintext";
import { Section } from "@/components/section/section";
import { SectionTitle } from "@/components/section-title/section-title";
import {
  defaultKeywords,
  generateMetaDescription,
  generateMetaTitle,
} from "@/constants/metadata";
import { truncateDescription } from "@/lib/utils";
import { fetchProject } from "@/services/projects";

interface Props {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: Props) {
  const project = await fetchProject(params.slug);

  if (!project) {
    return {
      title: generateMetaTitle("Proyecto no encontrado"),
      description: generateMetaDescription(
        "El proyecto que estás buscando no existe o ha sido eliminado.",
      ),
      keywords: [...defaultKeywords, "Proyecto no encontrado"],
    };
  }

  return {
    title: generateMetaTitle(project.nombre),
    description: project.descripcion
      ? generateMetaDescription(
          truncateDescription(
            extractPlainText({ data: project.descripcion }),
            160,
          ),
        )
      : generateMetaDescription(
          `Proyecto desarrollado por CSI PRO: ${project.nombre}`,
        ),
    keywords: [
      ...defaultKeywords,
      project.nombre,
      ...project.participantes.map((m) => m.miembro.short_name),
    ],
  };
}

export default async function ProjecPage({ params }: Props) {
  const project = await fetchProject(params.slug);

  if (!project) {
    return notFound();
  }

  // The main photo is already in the hero, so the gallery only shows up when
  // there are more; it then opens with the main one so the set is complete.
  const extraPhotos = project.imagenes_secundarias.map((item) => item.imagen);
  const gallery =
    extraPhotos.length > 0 ? [project.imagen_principal, ...extraPhotos] : [];

  const projectTitles = [
    ...(project.titles.length > 0
      ? ["PROJECTS"]
      : ["DEVS", "TECH", "PROJECTS"]),
    ...project.titles.map((t) => t.title),
  ];

  return (
    <>
      <Navbar titles={projectTitles} />
      <main className="w-full">
        <ProjectHero project={project} />
        <Section innerClassName="gap-12 pb-8 pt-8 lg:gap-16 lg:pt-12">
          <SectionTitle>DESCRIPCIÓN</SectionTitle>
          <ProjectAbout project={project} />
        </Section>
        <Section innerClassName="gap-12 pb-8 pt-8 lg:gap-16 lg:pt-12">
          <SectionTitle>GALERÍA</SectionTitle>
          <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12">
            {gallery.length > 0 ? (
              <ProjectGallery images={gallery} name={project.nombre} />
            ) : (
              <UnderConstruction
                title="Galería en construcción"
                description="Pronto subiremos más fotos de este proyecto."
              />
            )}
          </div>
        </Section>
        <Section innerClassName="gap-12 pb-12 pt-8 lg:gap-16 lg:pt-12">
          <SectionTitle>EQUIPO</SectionTitle>
          <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12">
            <ProjectTeam participants={project.participantes} />
          </div>
        </Section>
      </main>
    </>
  );
}
