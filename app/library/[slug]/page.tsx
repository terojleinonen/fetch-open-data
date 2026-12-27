import {bookEditorial} from '@/lib/book-editorial';
import {getWork} from '@/lib/data';
import {BookIntroduction} from '@/components/redesign/BookEditorial';
import { notFound } from "next/navigation";
import { LibraryReading } from "@/components/LibraryReading";
import { libraryStops } from "@/lib/library-trail";

export function generateStaticParams() { return libraryStops.map(stop => ({ slug: stop.id })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const title = slug === "henry-bowers" ? "The covered card" : libraryStops.find(stop => stop.id === slug)?.title || "Reading room";
  return { title: `${title} · The library` };
}
export default async function Reading({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stop = libraryStops.find(stop => stop.id === slug);
  if (!stop) notFound();
  const work=(slug==='it'||slug==='insomnia')?getWork(slug):undefined;
  const editorial=work?bookEditorial(work.id):undefined;
  return <LibraryReading id={stop.id}>{editorial&&<BookIntroduction record={editorial}/>}</LibraryReading>;
}
