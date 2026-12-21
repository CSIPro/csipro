import { FC } from "react";

// The grid and purple glow behind a centered page title (Eventos,
// Proyectos). Both fade out on every side so the hero doesn't end in a hard
// line. Place it inside a `relative` box.
export const HeroBackdrop: FC = () => (
  <div
    aria-hidden
    className="pointer-events-none absolute inset-0 overflow-hidden"
  >
    <div className="absolute inset-0 bg-[linear-gradient(#3b2f58_1px,transparent_1px),linear-gradient(90deg,#3b2f58_1px,transparent_1px)] opacity-60 [background-size:35px_35px] [mask-image:radial-gradient(ellipse_70%_75%_at_50%_45%,black_25%,transparent_75%)]" />
    <div className="absolute left-1/2 top-[40%] h-[26rem] w-[min(56rem,100%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(95,54,190,0.5),transparent)] blur-2xl" />
  </div>
);
