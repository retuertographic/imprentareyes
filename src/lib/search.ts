export const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Todas las palabras buscadas (sin tildes, admitiendo plurales) aparecen en alguno de los textos. */
export const matches = (query: string, ...texts: string[]) => {
  const hay = normalize(texts.join(" "));
  return normalize(query).split(/\s+/).filter(Boolean).every((w) => hay.includes(w.length > 4 ? w.replace(/(es|s)$/, "") : w));
};
