import snapshot from '@/catalogue-v2/public/site.json';
const index=snapshot.bookEditorial;

export type BookEditorial = {
  title: string;
  form: 'novel' | 'novella' | 'collection' | 'short fiction';
  reviewedOn: string;
  publication: {
    year: number;
    medium?: 'in-collection' | 'periodical' | 'anthology' | 'ebook' | 'book';
    collectionVersion?: { label?: string; year: number; containerWorkId: string; note: string };
    containerWorkId?: string;
    legacyYear?: number;
    precision: 'year';
    status: 'source-checked' | 'review-needed';
    scope: string;
    note: string;
    sources: EditorialSource[];
  };
  synopsis: {
    text: string;
    authorship: string;
    spoilers: 'premise-only';
    sources: EditorialSource[];
  };
};
export type EditorialSource = { name: string; url: string; supports: string };
const records = index.records as Record<string, BookEditorial>;
export const bookEditorialScope = index.scope;
export const bookEditorialRecords = Object.values(records);
export const bookEditorial = (id: string) => records[id];
