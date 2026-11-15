import { FC } from "react";

import { PhotoDeck } from "@/components/photo-deck/photo-deck";
import { RichText } from "@/components/rich-text/rich-text";
import { cn } from "@/lib/utils";
import { PopulatedMember } from "@/models/members";

interface Props {
  member: PopulatedMember;
}

export const ProfileAbout: FC<Props> = ({ member }) => {
  // The main photo leads the deck. Without extra photos, a card saying more
  // are on the way takes their place, so there's always something to flip.
  const extraPhotos = member["fotos-secundarias"].map((item) => item.imagen);
  const photos = [member.foto, ...extraPhotos];
  const firstName = member.nombres.split(" ")[0];

  return (
    <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 sm:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:px-12">
      <PhotoDeck
        photos={photos}
        seed={member.id}
        placeholder={
          extraPhotos.length === 0
            ? {
                title: "Más fotos en camino",
                description: `Estamos reuniendo fotos de ${firstName} en el laboratorio. Pronto podrás verlas aquí.`,
              }
            : undefined
        }
        className="mx-auto max-w-[17rem] sm:max-w-sm lg:max-w-md"
      />

      <div className="w-full max-lg:mx-auto max-lg:max-w-2xl">
        {member.sobre_mi ? (
          <RichText
            // @ts-expect-error The Lexical output structure isn't typed in the model
            data={member.sobre_mi}
            compact
            className={cn(
              "max-w-prose space-y-5 text-pretty text-base leading-relaxed text-white/65",
              // The first paragraph reads as an introduction.
              "[&>p:first-of-type]:text-lg [&>p:first-of-type]:leading-snug [&>p:first-of-type]:text-white md:[&>p:first-of-type]:text-xl",
              // Key words become small points of brand color.
              "[&_strong]:font-semibold [&_strong]:text-primary-light",
            )}
          />
        ) : (
          // No description yet: a quiet quote instead of an "empty" box.
          <figure className="max-w-prose">
            <span
              aria-hidden
              className="-mb-3 block h-12 font-serif text-8xl leading-[0.8] text-primary"
            >
              &ldquo;
            </span>
            <blockquote className="text-2xl italic leading-tight text-white/90 md:text-3xl">
              La historia de {firstName} está por escribirse.
            </blockquote>
            <figcaption className="mt-4 max-w-sm text-sm leading-relaxed text-white/45">
              Pronto podrás conocer más de su historia y lo que hace en el
              laboratorio.
            </figcaption>
            {/* A short rule to close the quote. */}
            <span
              aria-hidden
              className="mt-6 block h-0.5 w-12 rounded-full bg-primary-light/70"
            />
          </figure>
        )}
      </div>
    </div>
  );
};
