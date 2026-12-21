import { FC, ReactNode } from "react";

import { HeroBackdrop } from "@/components/decorations/hero-backdrop";
import { Navbar } from "@/components/navbar/navbar";
import { cn } from "@/lib/utils";

interface Props {
  /** Big label above the title, like "404". */
  code: string;
  title: string;
  description: ReactNode;
  /** Buttons or links, the main one first. */
  actions: ReactNode;
  navbarTitles: Array<string>;
}

// A full page for when there's nothing to show: a missing page or one that
// failed to load. Uses the same grid and glow as the list heroes, so it still
// feels like part of the site instead of a bare browser error.
export const StatusPage: FC<Props> = ({
  code,
  title,
  description,
  actions,
  navbarTitles,
}) => (
  <>
    <Navbar titles={navbarTitles} />
    <main className="relative flex min-h-[70vh] w-full items-center justify-center overflow-hidden px-6 py-24 sm:px-10 lg:py-32">
      <HeroBackdrop />
      <div className="relative flex max-w-xl flex-col items-center gap-5 text-center">
        <p
          aria-hidden
          className="bg-gradient-to-b from-white to-primary-light/60 bg-clip-text text-7xl font-bold leading-none tracking-tight text-transparent sm:text-8xl"
        >
          {code}
        </p>
        <h1 className="text-balance text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="text-balance text-white/70 sm:text-lg">{description}</p>
        <div className="mt-3 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          {actions}
        </div>
      </div>
    </main>
  </>
);

// Solid, so the grid behind never shows through the secondary buttons.
export const secondaryActionClassName = cn(
  "gap-2 rounded-xl border border-primary-light/60 bg-[hsl(256_38%_20%)] font-medium text-white",
  "hover:border-primary-light hover:bg-[hsl(256_40%_26%)] hover:text-white",
);
