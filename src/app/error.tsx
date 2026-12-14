"use client";

import { Home, RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import {
  secondaryActionClassName,
  StatusPage,
} from "@/components/status-page/status-page";
import { Button } from "@/components/ui/button";

// Shown when a page fails to load, most often because the CMS didn't answer.
// Visitors get a way to try again instead of the framework's error screen;
// the details stay in the console.
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const actions = (
    <>
      <Button className="gap-2 rounded-xl" onClick={reset}>
        <RotateCw size={18} aria-hidden />
        Intentar de nuevo
      </Button>
      <Button asChild variant="outline" className={secondaryActionClassName}>
        <Link href="/">
          <Home size={18} aria-hidden />
          Ir al inicio
        </Link>
      </Button>
    </>
  );

  return (
    <StatusPage
      navbarTitles={["OOPS", "ERROR", "OOPS"]}
      code="Ups"
      title="Algo salió mal al cargar esta página"
      description="Puede que el servidor esté tardando en responder. Intenta de nuevo en un momento."
      actions={actions}
    />
  );
}
