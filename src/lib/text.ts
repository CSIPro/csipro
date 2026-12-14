// True when a CMS text field has real content. Editors sometimes type "-" or
// "—" to leave a required field "empty"; those count as missing.
export const hasText = (value: string | null | undefined): value is string =>
  typeof value === "string" && !/^[\s\-–—.·_]*$/.test(value);

// Lowercase and without accents, so a search for "aplicacion" or "saul"
// finds "Aplicación" and "Saúl".
export const normalizeForSearch = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// True when every word of the query appears somewhere in the text.
export const matchesSearch = (text: string, query: string) => {
  const haystack = normalizeForSearch(text);
  return normalizeForSearch(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
};

// A CMS type in sentence case: "TALKS" → "Talks".
export const toTypeLabel = (type: string) =>
  type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
