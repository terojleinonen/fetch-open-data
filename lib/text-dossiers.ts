import snapshot from '@/catalogue-v2/public/site.json';
const dossierRecords=snapshot.dossiers;
export type DossierFact = {text:string;url:string;source:string;scope:string;spoiler?:boolean};
export type TextDossierData = {kind:'character'|'place';facts:DossierFact[];orientation?:string;lead?:DossierFact;note:string};
const official='StephenKing.com';
const fact=(text:string,url:string,scope='Official public synopsis',source=official,spoiler=false):DossierFact=>({text,url,scope,source,spoiler});
// Concise original paraphrases. Public descriptions are not named-edition verification.
const features=dossierRecords.characterFacts as Record<string,DossierFact[]>;
const leads=dossierRecords.characterLeads as Record<string,DossierFact>;
export function characterDossier(slug:string):TextDossierData {
 return {kind:'character',facts:features[slug]||[],lead:leads[slug],note:'Descriptions belong to a particular book and moment in the story. Adaptation designs are separate; unstated features remain open.'};
}
export function characterDescription(slug:string){return features[slug]?.filter(f=>!f.spoiler).map(f=>f.text).join(' ')||'';}

type PlaceInput={id:string;kind:string;region:string;summary:string;mapStatus:string;source:{name:string;url:string;note:string}};
const settings=dossierRecords.placeOrientations as Record<string,{text:string;url?:string}>;
export function placeDossier(place:PlaceInput):TextDossierData {
 const setting=settings[place.id];
 return {kind:'place',facts:[fact(`${place.kind==='real'?'Real place':'Fictional setting'} · ${place.region}`,place.source.url,place.source.note,place.source.name)],
  orientation:setting?.text||place.summary,
  lead:undefined,note:place.kind==='real'?'Real geography and its literary use are separate claims.':'An original orientation based on the linked setting references. This is not a quoted passage, canonical map or description of a filming location.',
  ...(setting?.url?{facts:[fact(`${place.kind==='real'?'Real place':'Fictional setting'} · ${place.region}`,place.source.url,place.source.note,place.source.name),fact('Setting reference',setting.url,'Official synopsis or jacket description')]}:{})};
}
