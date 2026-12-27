import Multiverse from '@/components/Multiverse';
import {worlds} from '@/lib/multiverse';
import {notFound} from 'next/navigation';
export function generateStaticParams(){return worlds.map(w=>({slug:w.slug}))}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!worlds.some(w=>w.slug===slug))notFound();return <Multiverse view="world" slug={slug}/>}
