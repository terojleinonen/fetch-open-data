import Multiverse from '@/components/Multiverse';
import {notFound} from 'next/navigation';
export async function generateMetadata({params}:{params:Promise<{view:string}>}){const {view}=await params;const title:Record<string,string>={graph:'Connections | Multiverse',timeline:'Timeline | Multiverse',sources:'Sources & certainty | Multiverse'};return {title:title[view]||'Multiverse'}}
export function generateStaticParams(){return ['graph','timeline','sources'].map(view=>({view}))}
export default async function Page({params}:{params:Promise<{view:string}>}){const {view}=await params;if(!['graph','timeline','sources'].includes(view))notFound();return <Multiverse view={view}/>}
