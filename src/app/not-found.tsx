import { CalendarDays, FolderOpen, Home } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

import {
  secondaryActionClassName,
  StatusPage,
} from "@/components/status-page/status-page";
import { Button } from "@/components/ui/button";
import { generateMetaTitle } from "@/constants/metadata";

export const metadata: Metadata = {
  title: generateMetaTitle("Página no encontrada"),
};

// Shown for any address that doesn't exist, including a project, event or
// member whose slug isn't in the CMS.
export default function NotFound() {
  const actions = (
    <>
      <Button asChild className="gap-2 rounded-xl">
        <Link href="/">
          <Home size={18} aria-hidden />
          Ir al inicio
        </Link>
      </Button>
      <Button asChild variant="outline" className={secondaryActionClassName}>
        <Link href="/proyectos">
          <FolderOpen size={18} aria-hidden />
          Ver proyectos
        </Link>
      </Button>
      <Button asChild variant="outline" className={secondaryActionClassName}>
        <Link href="/eventos">
          <CalendarDays size={18} aria-hidden />
          Ver eventos
        </Link>
      </Button>
    </>
  );

  return (
    <StatusPage
      navbarTitles={["404", "LOST", "404"]}
      code="404"
      title="No encontramos esta página"
      description="Puede que el enlace esté mal escrito o que la página ya no exista. Desde aquí puedes volver a explorar el laboratorio."
      actions={actions}
    />
  );
}
