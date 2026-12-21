"use client";

import { FC, MouseEvent, ReactNode } from "react";

interface Props {
  targetId: string;
  children: ReactNode;
  className?: string;
}

// An in-page link that glides to its target instead of jumping. It stays a
// real <a href="#id">, so it still works without JavaScript, and it respects
// the visitor's "reduce motion" setting.
export const ScrollToLink: FC<Props> = ({ targetId, children, className }) => {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(targetId);
    if (!target) return;

    event.preventDefault();

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    window.history.replaceState(null, "", `#${targetId}`);
  };

  return (
    <a href={`#${targetId}`} onClick={handleClick} className={className}>
      {children}
    </a>
  );
};
