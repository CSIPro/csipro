import { Users } from "lucide-react";
import { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  AmbientGlows,
  type Glow as AmbientGlow,
} from "@/components/decorations/ambient-glows";
import { EmptyState } from "@/components/empty-state/empty-state";
import { GlowContainer, Glow } from "@/components/glow/glow";
import GradientBackground from "@/components/gradient-background/gradient-background";
import { ProfileAbout } from "@/components/member-profile/profile-about";
import { ProfileHero } from "@/components/member-profile/profile-hero";
import { ProfileInfo } from "@/components/member-profile/profile-info";
import MemberEvents from "@/components/members-section/member-events";
import MemberProjects from "@/components/members-section/member-projects";
import { Navbar } from "@/components/navbar/navbar";
import { extractPlainText } from "@/components/rich-text/converters/plaintext";
import { Section } from "@/components/section/section";
import { SectionTitle } from "@/components/section-title/section-title";
import {
  defaultKeywords,
  generateMetaDescription,
  generateMetaTitle,
} from "@/constants/metadata";
import { truncateDescription } from "@/lib/utils";
import { fetchMember } from "@/services/members";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const member = await fetchMember(params.slug);

  if (!member) {
    return {
      title: generateMetaTitle("Miembro no encontrado"),
      description:
        "El miembro que estás buscando no existe o ha sido eliminado.",
      keywords: [...defaultKeywords, "Miembro no encontrado"],
    };
  }

  return {
    title: generateMetaTitle(member.short_name),
    description: member.sobre_mi
      ? generateMetaDescription(
          truncateDescription(extractPlainText({ data: member.sobre_mi }), 160),
        )
      : generateMetaDescription(
          `Perfil de ${member.nombres} ${member.apellidos}, miembro de CSI PRO.`,
        ),
    keywords: [
      ...defaultKeywords,
      "Miembros CSI PRO",
      member.nombres,
      member.apellidos,
      member.short_name,
      member.subtitle,
      ...(member.tecnologias.map(
        (tech) => `Desarrolladores de ${tech.nombre}`,
      ) || []),
    ],
  };
}

// Light behind the info cards: purple on the left, magenta and orange on
// the right, below the section title.
// The member's projects and events, each with its own light so the page
// doesn't repeat itself as you scroll.
const PROJECTS_GLOWS: Array<AmbientGlow> = [
  { color: "violet", x: 8, y: 50, size: 32, opacity: 0.45 },
  { color: "orange", x: 90, y: 60, size: 26, opacity: 0.3 },
];

const EVENTS_GLOWS: Array<AmbientGlow> = [
  { color: "magenta", x: 10, y: 60, size: 30, opacity: 0.5 },
  { color: "purple", x: 90, y: 45, size: 36, opacity: 0.5 },
];

const INFO_GLOWS: Array<AmbientGlow> = [
  { color: "purple", x: 10, y: 55, size: 34, opacity: 0.5 },
  { color: "magenta", x: 90, y: 50, size: 30, opacity: 0.5 },
  { color: "orange", x: 86, y: 75, size: 22, opacity: 0.3 },
];

export default async function Page({ params }: { params: { slug: string } }) {
  const member = await fetchMember(params.slug);

  if (!member) {
    return notFound();
  }

  const hasProjects = member.proyectos.totalDocs > 0;
  const hasEvents = member.eventos.totalDocs > 0;

  return (
    <>
      <Navbar titles={["TEAM", "LEGACY", "MEMBERS"]} />
      <main className="w-full">
        <Section>
          <div className="relative w-full">
            <GradientBackground />
            <GlowContainer>
              <Glow className="left-[65%] bg-[radial-gradient(circle,rgba(170,13,255,0.1)_35%,rgba(255,58,235,0)_30%)]" />
            </GlowContainer>
            <ProfileHero member={member} />
          </div>
        </Section>

        <Section innerClassName="gap-12 pb-8 pt-8 lg:gap-16 lg:pt-12">
          <SectionTitle>SOBRE MÍ</SectionTitle>
          <ProfileAbout member={member} />
        </Section>

        <Section
          className="isolate"
          innerClassName="gap-12 pb-8 pt-8 lg:gap-16 lg:pt-12"
        >
          <AmbientGlows glows={INFO_GLOWS} />
          <SectionTitle>INFORMACIÓN</SectionTitle>
          <ProfileInfo member={member} />
        </Section>

        {hasProjects ? (
          <Section
            className="isolate"
            innerClassName="gap-12 pb-8 pt-8 lg:gap-16 lg:pt-12"
          >
            <AmbientGlows glows={PROJECTS_GLOWS} />
            <SectionTitle>PROYECTOS</SectionTitle>
            <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12">
              <MemberProjects memberId={member.id} />
            </div>
          </Section>
        ) : null}

        {hasEvents ? (
          <Section
            className="isolate"
            innerClassName="gap-12 pb-8 pt-8 lg:gap-16 lg:pt-12"
          >
            <AmbientGlows glows={EVENTS_GLOWS} />
            <SectionTitle>EVENTOS</SectionTitle>
            <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12">
              <MemberEvents memberId={member.id} />
            </div>
          </Section>
        ) : null}

        {!hasProjects && !hasEvents ? (
          <Section innerClassName="gap-12 pb-8 pt-8 lg:gap-16 lg:pt-12">
            <SectionTitle>PARTICIPACIÓN</SectionTitle>
            <div className="mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-12">
              <EmptyState
                icon={Users}
                title="Aún no participa en proyectos ni eventos"
                description={`Cuando ${member.nombres.split(" ")[0]} se sume a un proyecto o evento del laboratorio, aparecerá aquí.`}
              />
            </div>
          </Section>
        ) : null}

        <div className="pb-16" />
      </main>
    </>
  );
}
