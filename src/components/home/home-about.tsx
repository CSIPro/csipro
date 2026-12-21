import { ArrowRight, Code2, Landmark, Rocket, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FC, Suspense } from "react";

import { Chip, ChipIcon, ChipLabel } from "@/components/chip/chip";
import { DotOrbit } from "@/components/decorations/dot-orbit";
import { PillarCard } from "@/components/pillar-card/pillar-card";
import {
  SummaryChips,
  SummaryChipsSkeleton,
} from "@/components/summary-chips/summary-chips";
import { Button } from "@/components/ui/button";

// What being part of the lab looks like, in three short cards.
const PILLARS = [
  {
    icon: Code2,
    title: "Aprender haciendo",
    description: "Proyectos reales, más allá de las aulas.",
  },
  {
    icon: Users,
    title: "Colaborar",
    description: "En equipo, con la comunidad universitaria.",
  },
  {
    icon: Rocket,
    title: "Crecer",
    description: "En lo personal y en lo profesional.",
  },
];

// A few loose dots around the photo, like the ones on the member profile.
const PHOTO_DOTS = [
  "-left-3 top-[18%] size-2 bg-[#33C3EF]",
  "-left-5 top-[70%] size-1.5 bg-primary-light",
  "-right-4 top-[42%] size-2.5 bg-[#F0A1E8]",
  "-right-2 -top-4 size-1.5 bg-[#FF9E45]",
  "right-[30%] -bottom-6 size-2 bg-[#00C792]",
];

// The home page's "Nosotros" section: a photo of the lab beside a short
// introduction, three highlights and the lab's numbers.
export const HomeAbout: FC = () => (
  <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 sm:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:px-12">
    <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
      <DotOrbit dots={PHOTO_DOTS} className="hidden sm:block" />
      <div className="-rotate-2 transition-transform duration-300 hover:rotate-0">
        <div className="rounded-2xl bg-[linear-gradient(235deg,#33C3EF,hsl(var(--surface))_50%,#A582F4)] p-0.5 shadow-[0_16px_48px_-16px_hsl(var(--primary))]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-surface">
            <picture>
              <source
                srcSet="/nosotros/everyone/everyone-large.webp"
                media="(min-width: 1400px)"
                type="image/webp"
              />
              <source
                srcSet="/nosotros/everyone/everyone-medium.webp"
                media="(min-width: 600px)"
                type="image/webp"
              />
              <source
                srcSet="/nosotros/everyone/everyone-small.webp"
                media="(max-width: 599px)"
                type="image/webp"
              />
              <Image
                src="/nosotros/everyone/everyone.webp"
                fill
                alt="Miembros de CSI PRO al 2024."
                className="object-cover object-[50%_30%]"
                sizes="(min-width: 1024px) 40vw, 90vw"
                loading="lazy"
              />
            </picture>
            <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background/80 to-transparent" />
            <Chip
              background
              className="absolute bottom-3 left-3 bg-background/75 backdrop-blur"
            >
              <ChipLabel className="text-xs sm:text-sm">
                Miembros de CSI PRO, 2024
              </ChipLabel>
            </Chip>
          </div>
        </div>
      </div>
    </div>

    <div className="flex flex-col gap-6 max-lg:items-center max-lg:text-center">
      <Chip background>
        <ChipIcon>
          <Landmark size={16} aria-hidden />
        </ChipIcon>
        <ChipLabel className="text-sm">
          Laboratorio de la Universidad de Sonora
        </ChipLabel>
      </Chip>

      <h3 className="text-balance text-3xl font-bold leading-tight md:text-4xl">
        Un laboratorio hecho{" "}
        <span className="text-primary">por estudiantes</span>
      </h3>

      <p className="max-w-prose text-pretty text-base leading-relaxed text-white/65 md:text-lg">
        Desarrollamos software para{" "}
        <span className="text-primary-light">aprender haciendo</span> y
        beneficiar a la comunidad universitaria, con experiencia práctica más
        allá de las aulas. Desde 2014, CSI PRO impulsa el interés de los
        estudiantes en la tecnología.
      </p>

      <ul className="grid w-full gap-3 text-left sm:grid-cols-3">
        {PILLARS.map((pillar) => (
          <li key={pillar.title}>
            <PillarCard {...pillar} compact />
          </li>
        ))}
      </ul>

      <Suspense fallback={<SummaryChipsSkeleton />}>
        <SummaryChips className="lg:justify-start" />
      </Suspense>

      <div className="flex flex-wrap gap-3 max-lg:justify-center">
        <Button asChild className="group gap-2 rounded-xl">
          <Link href="/nosotros">
            Conoce al equipo
            <ArrowRight
              size={18}
              aria-hidden
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="rounded-xl border border-primary-light/50 bg-primary/10 font-medium text-primary-light hover:border-primary-light hover:bg-primary/20 hover:text-white"
        >
          <Link href="/proyectos">Ver proyectos</Link>
        </Button>
      </div>
    </div>
  </div>
);
