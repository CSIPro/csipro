import { convertLexicalToPlaintext } from "@payloadcms/richtext-lexical/plaintext";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const extractPlainText = ({ data }: { data: any }) =>
  convertLexicalToPlaintext({ data });

// True when a rich text field has any words. The CMS can save an "empty"
// description as a blank paragraph, which isn't null.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const hasRichText = (data: any) =>
  Boolean(data) && extractPlainText({ data }).trim().length > 0;
