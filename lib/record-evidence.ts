import {connections} from '@/lib/multiverse';
export type RecordKind = 'work'|'character'|'place'|'adaptation';
// Explicit claim-to-record associations. Merely sharing a setting never adds claims.
export const recordClaimLinks: Record<string,string[]> = {
 'work:hearts-in-atlantis-collection':['ted-brautigan-return'],
 'work:low-men-in-yellow-coats':['ted-brautigan-return'],
 'work:insomnia':['patrick-danville-return'],
 'work:the-talisman':['territories-reference'],
 'work:black-house':['territories-reference','black-house-tower'],
 'work:the-dark-tower-the-gunslinger':['roland-journey'],
 'work:the-dark-tower-song-of-susannah':['todash-between-worlds'],
 'work:the-dark-tower':['roland-journey','patrick-danville-return','ted-brautigan-return'],
 'work:the-dark-tower-wolves-of-the-calla':['callahan-return'],
 'work:salem-s-lot':['callahan-return'],
 'work:the-mist':['mist-todash-theory'],
 'place:derry':['derry-reference'],
 'place:mid-world':['roland-journey'],
 'character:patrick-danville':['patrick-danville-return'],
 'character:father-callahan':['callahan-return'],
};
export function recordEvidence(kind:RecordKind,slug:string){const ids=recordClaimLinks[`${kind}:${slug}`]||[];return connections.filter(c=>ids.includes(c.id))}
