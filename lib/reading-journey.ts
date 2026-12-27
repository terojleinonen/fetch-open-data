export const readingJourneyKey='sku-reading-journey-v1';
export type ReadingJourney={routeId:string;step:number};
// Store a route and a stop only: never spoiler state, claims or arbitrary links.
export function readReadingJourney(raw:string|null,routes:readonly {id:string}[]):ReadingJourney|null{
 try{const value:unknown=JSON.parse(raw||'null');if(!value||typeof value!=='object')return null;const candidate=value as ReadingJourney;
 if(!routes.some(route=>route.id===candidate.routeId)||!Number.isInteger(candidate.step)||candidate.step<1||candidate.step>4)return null;
 return {routeId:candidate.routeId,step:candidate.step};}catch{return null}
}
