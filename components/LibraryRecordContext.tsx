import Link from '@/components/SiteLink';
export function LibraryRecordContext({section,name,href}:{section:string;name:string;href:string}){
 return <nav className="collection-breadcrumb record-context" aria-label="Record location"><Link href="/">The entrance</Link><span>/</span><Link href={href}>{section}</Link><span>/</span><span>{name}</span><Link href="/multiverse">The other wing ↗</Link></nav>;
}
