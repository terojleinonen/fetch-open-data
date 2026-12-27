import {connections,type AtlasConnection} from '@/lib/multiverse';
export const atlasRoutes=[
 {id:'hearts-to-the-tower',title:'Hearts in Atlantis → the Tower',worlds:['dark-tower'],claims:['ted-brautigan-return']},
 {id:'talisman-to-the-tower',title:'The Talisman → Black House → the Tower',worlds:['territories','dark-tower'],claims:['territories-reference','black-house-tower']},
 {id:'insomnia-to-the-tower',title:'Insomnia → Derry → the Tower',worlds:['derry','dark-tower'],claims:['derry-reference','patrick-danville-return']},
 {id:'a-priest-to-mid-world',title:'A Maine town → Mid-World',worlds:['mid-world'],claims:['callahan-return']},
];
const hiddenClaimTokens:Record<string,string>={'ted-brautigan-return':'story-09','black-house-tower':'story-02','patrick-danville-return':'story-05','callahan-return':'story-06'};
export function claimToken(id:string){return hiddenClaimTokens[id]||id}
export type AtlasContext={trail:string;claim:string;spoilers:boolean;step?:number};
export function readAtlasContext(params:{get:(key:string)=>string|null}):AtlasContext{
 const route=atlasRoutes.find(r=>r.id===params.get('trail'));const claim=connections.find(c=>(c.id===params.get('claim')||claimToken(c.id)===params.get('claim'))&&(!route||route.claims.includes(c.id)));
 const rawStep=params.get('step');const step=route&&rawStep&&/^[1-4]$/.test(rawStep)?Number(rawStep):undefined;
 return {trail:route?.id||'',claim:claim?.id||'',spoilers:params.get('spoilers')==='1',...(step?{step}:{})};
}
export function atlasHref(path:string,context:AtlasContext){
 if(!/^\/(?!\/)/.test(path))throw new Error('Atlas links must be internal');
 const url=new URL(path,'https://atlas.invalid');for(const key of ['trail','claim','spoilers','step'])url.searchParams.delete(key);
 if(context.trail)url.searchParams.set('trail',context.trail);if(context.claim)url.searchParams.set('claim',claimToken(context.claim));if(context.spoilers)url.searchParams.set('spoilers','1');if(atlasRoutes.some(r=>r.id===context.trail)&&Number.isInteger(context.step)&&context.step!>=1&&context.step!<=4)url.searchParams.set('step',String(context.step));
 for(const [id,token] of Object.entries(hiddenClaimTokens)){if(url.hash===`#claim-${id}`)url.hash='connection-inspector';if(url.hash===`#evidence-${id}`)url.hash=`evidence-${token}`;}
 return `${url.pathname}${url.search}${url.hash}`;
}
export function claimHeading(claim:AtlasConnection,spoilers:boolean){return claim.spoiler&&!spoilers?'Covered story connection':`${claim.from} → ${claim.to}`}
export function claimSearchText(claim:AtlasConnection,spoilers:boolean){return claim.spoiler&&!spoilers?`Covered story connection ${claim.relation} ${claim.type}`:`${claim.from} ${claim.to} ${claim.claim}`}
export const claimRecords:Record<string,{title:string;href:string}[]>={
 'ted-brautigan-return':[{title:'Low Men in Yellow Coats · story record',href:'/works/low-men-in-yellow-coats'},{title:'Hearts in Atlantis · collection',href:'/works/hearts-in-atlantis-collection'},{title:'The Dark Tower · seventh volume',href:'/works/the-dark-tower'}],
 'territories-reference':[{title:'The Talisman · book record',href:'/works/the-talisman'},{title:'Black House · book record',href:'/works/black-house'}],
 'black-house-tower':[{title:'Black House · book record',href:'/works/black-house'},{title:'Territories · world dossier',href:'/multiverse/world/territories'}],
 'derry-reference':[{title:'Derry · place record',href:'/places/derry'},{title:'Insomnia · book record',href:'/works/insomnia'}],
 'patrick-danville-return':[{title:'Insomnia · book record',href:'/works/insomnia'},{title:'The Dark Tower · seventh volume',href:'/works/the-dark-tower'}],
 'callahan-return':[{title:'’Salem’s Lot · book record',href:'/works/salem-s-lot'},{title:'Wolves of the Calla · fifth volume',href:'/works/the-dark-tower-wolves-of-the-calla'}],
};
