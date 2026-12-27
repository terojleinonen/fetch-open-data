export type LibrarySearchItem = { title: string; kind: string; href: string };

export const readingSelections = [
  { title: "Carrie", shelf: "WHERE IT BEGAN", note: "A short first visit. A small town, an outsider, and the book that opened the door.", mood: "Start here" },
  { title: "The Shining", shelf: "STAY A LITTLE LONGER", note: "An isolated hotel. A family for the winter. A familiar door into King’s world.", mood: "Atmosphere & dread" },
  { title: "The Green Mile", shelf: "BEYOND THE SHADOWS", note: "For the reader drawn to compassion, impossible things, and the people in between.", mood: "The human heart" },
] as const;

export function searchLibrary(items: LibrarySearchItem[], query: string) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return items.filter(item => terms.every(term => `${item.title} ${item.kind}`.toLocaleLowerCase().includes(term)))
    .sort((a, b) => Number(b.title.toLocaleLowerCase() === query.trim().toLocaleLowerCase()) - Number(a.title.toLocaleLowerCase() === query.trim().toLocaleLowerCase()) || a.title.localeCompare(b.title));
}
