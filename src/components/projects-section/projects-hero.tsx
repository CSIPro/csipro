import { FC } from "react";

import { Chip, ChipLabel } from "@/components/chip/chip";
import { DotOrbit } from "@/components/decorations/dot-orbit";

interface Props {
  totals: { "en-proceso": number; finalizados: number; "en-pausa": number };
}

// Loose dots around the title, in the accent colors, placed by hand so they look scattered but never sit on the
// text. Inside the hero's own box, so they can't push the page wider on
// phones.
const TITLE_DOTS = [
  "left-[8%] top-[18%] size-2 bg-[#33C3EF]",
  "left-[16%] top-[58%] size-1.5 bg-primary-light",
  "left-[4%] top-[78%] size-2.5 bg-[#F0A1E8] max-sm:hidden",
  "left-[24%] top-[6%] size-1.5 bg-[#FF9E45]",
  "right-[10%] top-[12%] size-2.5 bg-[#FF9E45]",
  "right-[5%] top-[46%] size-1.5 bg-[#00C792]",
  "right-[18%] top-[80%] size-2 bg-primary-light max-sm:hidden",
  "right-[26%] top-[4%] size-1.5 bg-[#F0A1E8] max-sm:hidden",
];

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

// Title, a short intro and a summary of the projects by status, in the same
// colors as each project's status chip.
export const ProjectsHero: FC<Props> = ({ totals }) => {
  const summary = [
    {
      count: totals["en-proceso"],
      label: plural(totals["en-proceso"], "en proceso", "en proceso"),
      variant: "blue",
    },
    {
      count: totals.finalizados,
      label: plural(totals.finalizados, "finalizado", "finalizados"),
      variant: "purple",
    },
    {
      count: totals["en-pausa"],
      label: plural(totals["en-pausa"], "en pausa", "en pausa"),
      variant: "orange",
    },
  ].filter(({ count }) => count > 0);

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-6 pb-12 pt-12 text-center sm:px-10 lg:px-12 lg:pb-16 lg:pt-20">
      <DotOrbit dots={TITLE_DOTS} />
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-balance text-4xl font-bold leading-tight sm:text-6xl">
          ¡Descubre los proyectos del{" "}
          <span className="text-primary">CSI&nbsp;PRO</span>!
        </h1>
        <p className="max-w-xl text-pretty text-base text-white/65 sm:text-lg">
          Proyectos de los miembros del laboratorio que resuelven problemas
          reales con nuevas tecnologías.
        </p>
      </div>

      {summary.length > 0 ? (
        <ul className="flex flex-wrap items-center justify-center gap-2">
          {summary.map(({ label, variant }) => (
            <li key={label}>
              <Chip
                variant={variant as "blue" | "purple" | "orange"}
                background
              >
                <span
                  className="size-1.5 rounded-full bg-current"
                  aria-hidden
                />
                <ChipLabel className="text-sm">{label}</ChipLabel>
              </Chip>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};
