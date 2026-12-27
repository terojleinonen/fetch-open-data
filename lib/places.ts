import snapshot from '@/catalogue-v2/public/site.json';
const placeRecords=snapshot.places;
import { works } from "@/lib/data";
export type PlaceKind = "fictional" | "real" | "screen"; export type MapStatus = "exact" | "approximate" | "inspired" | "unmapped";
export type Place = { id: string; name: string; kind: PlaceKind; region: string; mapStatus: MapStatus; coordinateSystem?: "schematic" | "unmapped"; x?: number; y?: number; summary: string; workTitles: string[]; inspiration?: string; source: { name: string; url: string; note: string } };
export const places: Place[] = placeRecords as Place[];
export const getPlace = (id: string) => places.find(p => p.id === id); export const placeWorks = (p: Place) => p.workTitles.map(t => works.find(w => w.title === t)).filter(Boolean); export const workPlaces = (title: string) => places.filter(p => p.workTitles.includes(title));
