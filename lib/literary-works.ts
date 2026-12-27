export type LiteraryWork = {
  id: string; title: string; href: string; type: string; year?: number;
  imageUrl?: string; publisher?: string; collection?: string;
  places: string[]; adaptations: number; searchText: string;
};
export type LiteraryTrail = "all" | "first" | "derry" | "screen";
export type LiteraryOrder = "newest" | "oldest" | "title";
export const literaryPageSize = 24;
export const firstEncounterTitles = ["Carrie", "The Shining", "Misery"];
export const workTypeLabels: Record<string, string> = {
  book: "Books", collection: "Collections", novella: "Novellas", "short-story": "Short stories", poem: "Poems",
  play: "Plays", screenplay: "Screenplays", teleplay: "Teleplays",
};
export const workTypeLabel = (type: string) => workTypeLabels[type] || type.replaceAll("-", " ");
export const normalizeLiterarySearch = (value: string) => value.toLowerCase().normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

export function filterLiteraryWorks(items: LiteraryWork[], filters: {
  query: string; type: string; trail: LiteraryTrail; order: LiteraryOrder;
}) {
  const query = normalizeLiterarySearch(filters.query);
  const terms = query.split(" ").filter(Boolean);
  return items.filter(item => {
    if (filters.type !== "all" && item.type !== filters.type) return false;
    if (filters.trail === "first" && !firstEncounterTitles.includes(item.title)) return false;
    if (filters.trail === "derry" && !item.places.includes("Derry")) return false;
    if (filters.trail === "screen" && item.adaptations === 0) return false;
    const text = normalizeLiterarySearch(`${item.title} ${item.type} ${workTypeLabel(item.type)} ${item.year || ""} ${item.searchText} ${item.places.join(" ")}`);
    return terms.every(term => text.includes(term));
  }).sort((a, b) => {
    if (query) {
      const exact = Number(normalizeLiterarySearch(b.title) === query) - Number(normalizeLiterarySearch(a.title) === query);
      if (exact) return exact;
    }
    if (filters.order === "title") return a.title.localeCompare(b.title);
    // Undated works always follow dated works, in either direction.
    if (a.year == null && b.year != null) return 1;
    if (b.year == null && a.year != null) return -1;
    const years = filters.order === "oldest" ? (a.year || 0) - (b.year || 0) : (b.year || 0) - (a.year || 0);
    return years || a.title.localeCompare(b.title);
  });
}
