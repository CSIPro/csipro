import { CSSProperties, FC } from "react";

import { Chip, ChipIcon, ChipLabel } from "@/components/chip/chip";
import { CMS_URL } from "@/lib/utils";

interface Props {
  name: string;
  /** CMS path of the technology's monochrome logo. */
  logoUrl: string;
}

// A purple chip with the technology's monochrome logo as its icon.
export const MonoTechChip: FC<Props> = ({ name, logoUrl }) => (
  <Chip background>
    <ChipIcon>
      {/* The monochrome logo used as a luminance mask: white areas take the
          chip's purple and dark areas are cut out, so letters inside a logo
          (like "TS") stay readable even when the SVG paints them dark. */}
      <span
        aria-hidden
        className="block size-[18px] bg-current"
        style={
          {
            // The mode goes inside the shorthand: a separate mask-mode is
            // reset by -webkit-mask in Chrome.
            WebkitMask: `url(${CMS_URL}${logoUrl}) center / contain no-repeat`,
            mask: `url(${CMS_URL}${logoUrl}) center / contain no-repeat luminance`,
            WebkitMaskSourceType: "luminance",
          } as CSSProperties
        }
      />
    </ChipIcon>
    <ChipLabel className="text-sm">{name}</ChipLabel>
  </Chip>
);
