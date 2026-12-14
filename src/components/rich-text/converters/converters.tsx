import { DefaultNodeTypes } from "@payloadcms/richtext-lexical";
import { JSXConvertersFunction } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";

import { PopulatedEvent } from "@/models/events";
import { PopulatedMember } from "@/models/members";
import { PopulatedProject } from "@/models/projects";

import { LinkToEvent } from "../links/link-to-event";
import { LinkToMember } from "../links/link-to-member";
import { LinkToProject } from "../links/link-to-project";

const HEADINGS: Record<
  string,
  { Tag: "h3" | "h4" | "h5" | "h6"; className: string }
> = {
  h1: {
    Tag: "h3",
    className: "text-white text-2xl font-bold leading-snug md:text-3xl",
  },
  h2: {
    Tag: "h4",
    className: "text-white text-xl font-semibold leading-snug md:text-2xl",
  },
  h3: {
    Tag: "h5",
    className: "text-white text-lg font-semibold leading-snug md:text-xl",
  },
  h4: {
    Tag: "h6",
    className: "text-white text-base font-semibold leading-snug",
  },
  h5: {
    Tag: "h6",
    className: "text-white text-base font-semibold leading-snug",
  },
  h6: {
    Tag: "h6",
    className: "text-white text-base font-semibold leading-snug",
  },
};

export const jsxConverter: JSXConvertersFunction<DefaultNodeTypes> = ({
  defaultConverters,
}) => ({
  ...defaultConverters,
  // Rich text always sits under the page's own h1 and a section h2, so the
  // editor's levels shift down one step (h1 → h3 … h4–h6 → h6) and keep their
  // relative sizes. Children render as nodes so bold or links inside a
  // heading survive.
  heading: ({ node, nodesToJSX }) => {
    const { Tag, className } = HEADINGS[node.tag] ?? HEADINGS.h6;

    return (
      <Tag className={className}>{nodesToJSX({ nodes: node.children })}</Tag>
    );
  },
  link: ({ node }) => {
    if (node.fields.doc) {
      const relation = node.fields.doc.relationTo;

      // @ts-expect-error This exists
      const text = node.children[0].text ?? undefined;

      if (relation === "miembros") {
        return (
          <LinkToMember member={node.fields.doc.value as PopulatedMember}>
            {text}
          </LinkToMember>
        );
      }

      if (relation === "proyectos") {
        return (
          <LinkToProject project={node.fields.doc.value as PopulatedProject}>
            {text}
          </LinkToProject>
        );
      }

      if (relation === "eventos") {
        return (
          <LinkToEvent event={node.fields.doc.value as PopulatedEvent}>
            {text}
          </LinkToEvent>
        );
      }
    }

    if (node.fields.linkType === "custom") {
      // @ts-expect-error This exists
      const text = node.children[0].text ?? undefined;

      return (
        <Link href={node.fields.url!} className="font-medium underline">
          {text}
        </Link>
      );
    }
  },
});

// Same as jsxConverter, but drops empty paragraphs. Editors often press Enter
// twice to "add space", which renders as <p><br /></p> and leaves uneven
// gaps; with this the layout's own spacing decides the rhythm.
export const compactJsxConverter: JSXConvertersFunction<DefaultNodeTypes> = (
  args,
) => {
  const converters = jsxConverter(args);
  const paragraph = converters.paragraph;

  return {
    ...converters,
    paragraph: (props) => {
      if (props.node.children.length === 0) return null;
      return typeof paragraph === "function" ? paragraph(props) : null;
    },
  };
};
