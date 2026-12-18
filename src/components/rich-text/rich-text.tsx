import { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import { RichText as RichTextConverter } from "@payloadcms/richtext-lexical/react";
import { HTMLAttributes } from "react";

import { compactJsxConverter, jsxConverter } from "./converters/converters";

interface Props extends HTMLAttributes<HTMLDivElement> {
  data: SerializedEditorState;
  /** Skip empty paragraphs so spacing comes from the layout, not the CMS. */
  compact?: boolean;
}

export const RichText = ({ className, compact = false, ...rest }: Props) => {
  return (
    <RichTextConverter
      className={className}
      {...rest}
      converters={compact ? compactJsxConverter : jsxConverter}
    />
  );
};
