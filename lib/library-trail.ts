export const libraryStops = [
  { id: "it", title: "It", kind: "The book", href: "/library/it", record: "/works/it" },
  { id: "derry", title: "Derry", kind: "The town", href: "/library/derry", record: "/places/derry" },
  { id: "henry-bowers", title: "Henry Bowers", kind: "The name", href: "/library/henry-bowers", record: "/characters/henry-bowers" },
  { id: "insomnia", title: "Insomnia", kind: "Another book", href: "/library/insomnia", record: "/works/insomnia" },
] as const;

export type LibraryStopId = (typeof libraryStops)[number]["id"];
export type LibraryMemory = { visited: LibraryStopId[]; revealed: boolean };
export const emptyLibraryMemory: LibraryMemory = { visited: [], revealed: false };
export const libraryMemoryKey = "sku-library-visit-v1";

export function readLibraryMemory(value: string | null): LibraryMemory {
  try {
    const parsed: unknown = JSON.parse(value || "null");
    if (!parsed || typeof parsed !== "object") return emptyLibraryMemory;
    const candidate = parsed as Record<string, unknown>;
    return {
      visited: Array.isArray(candidate.visited)
        ? [...new Set(candidate.visited.filter((id): id is LibraryStopId => libraryStops.some(stop => stop.id === id)))]
        : [],
      revealed: candidate.revealed === true,
    };
  } catch { return emptyLibraryMemory; }
}

export function librarianNote(memory: LibraryMemory) {
  if (libraryStops.every(stop => memory.visited.includes(stop.id))) return {
    label: "LEFT FOR YOUR RETURN", heading: "You found the other book.",
    text: "I left a place for it beside the first. They have been waiting on the same shelf for some time.",
  };
  if (memory.visited.includes("derry")) return {
    label: "A NEW NOTE", heading: "You have been to Derry.",
    text: "There is another volume from that town. I have moved it a little closer. You needn’t thank me.",
  };
  if (memory.visited.length) return {
    label: "YOUR PLACE IS KEPT", heading: "You left a page open.",
    text: "No hurry. The town will still be there when you return. It generally is.",
  };
  return {
    label: "A NOTE, UNSIGNED", heading: "I thought you might come.",
    text: "A book, a name, a town. Start with whichever you like. I have put them within reach.",
  };
}
