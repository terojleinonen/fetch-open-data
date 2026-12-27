export type DossierFact = {text:string;url:string;source:string;scope:string;spoiler?:boolean};
export type TextDossierData = {kind:'character'|'place';facts:DossierFact[];orientation?:string;lead?:DossierFact;note:string};
const official='StephenKing.com';
const novel=(slug:string)=>`https://stephenking.com/works/novel/${slug}.html`;
const fact=(text:string,url:string,scope='Official public synopsis',source=official,spoiler=false):DossierFact=>({text,url,scope,source,spoiler});
// Concise original paraphrases. Public descriptions are not named-edition verification.
const features:Record<string,DossierFact[]>={
 'annie-wilkes':[fact('Large-built; a former nurse.',novel('misery'),'Jacket description; exact hair and eye colour remain unconfirmed')],
 'leland-gaunt':[fact('Proprietor of Needful Things, a newly opened shop in Castle Rock.',novel('needful-things'),'Story role; physical features remain unconfirmed')],
 'arnie-cunningham':[fact('Seventeen years old at the beginning of Christine.',novel('christine'))],
 'christine-car':[fact('A 1958 Plymouth Fury with white-over-red two-tone paint.',novel('christine'),'Synopsis and jacket description')],
 'cujo':[fact('A Saint Bernard weighing about 200 pounds (91 kilograms).',novel('cujo'),'Jacket description')],
 'danny-torrance':[fact('Five years old in The Shining. This is a childhood description, not his later appearance in Doctor Sleep.',novel('shining'),'Jacket description')],
 'roland-deschain':[fact('Tall and lean, with dark hair turning grey and pale blue eyes.','https://www.simonandschuster.net/books/Stephen-Kings-The-Dark-Tower-Concordance/Robin-Furth/The-Dark-Tower/9781451694871','Robin Furth’s introduction; published reference, not an edition-level citation','Simon & Schuster')],
 'eldred-jonas':[fact('White hair is identified in the official guide’s description.','https://stephenking.com/darktower/misc/dark_tower_characters.html','Big Coffin Hunters entry')],
 'winston-church':[fact('The Creed family’s cat, listed as five years old. Coat colour and breed are not established here.',novel('pet-sematary'),'Official character index')],
 'little-sisters':[fact('Hospitalers wearing habits with a red-rose emblem; the guide also describes their supernatural nature.','https://stephenking.com/darktower/misc/dark_tower_characters.html','Little Sisters of Eluria entry',official,true)],
 'carrie-white':[fact('A high-school student whose ill-fitting clothes contribute to her sense of being out of place.',novel('carrie'),'Jacket description')],
};
// Existing reference leads are kept tentative and collapsed, never promoted to facts.
const leads:Record<string,DossierFact>={
 'margaret-white':fact('Existing research notes mention a heavy build, white hair and dark clothing. These details still need a named-edition check.','https://stephenking.fandom.com/wiki/Margaret_White','Unverified reference lead','Stephen King Wiki'),
 'henry-bowers':fact('Existing research notes describe a strong twelve-year-old with a waxed flattop. This is a childhood lead, pending an edition-level check.','https://stephenking.fandom.com/wiki/Henry_Bowers','Unverified reference lead','Stephen King Wiki'),
 'charlie-mcgee':fact('Existing research notes mention shoulder-length blond hair and blue eyes. A directly checked passage is still needed.','https://stephenking.fandom.com/wiki/Charlie_McGee','Unverified reference lead','Stephen King Wiki'),
 'george-stark':fact('Existing research notes describe a tall, strongly built man with blond hair and blue eyes. These details remain provisional.','https://stephenking.fandom.com/wiki/George_Stark','Unverified reference lead','Stephen King Wiki'),
};
export function characterDossier(slug:string):TextDossierData {
 return {kind:'character',facts:features[slug]||[],lead:leads[slug],note:'Descriptions belong to a particular book and moment in the story. Adaptation designs are separate; unstated features remain open.'};
}
export function characterDescription(slug:string){return features[slug]?.filter(f=>!f.spoiler).map(f=>f.text).join(' ')||'';}

type PlaceInput={id:string;kind:string;region:string;summary:string;mapStatus:string;source:{name:string;url:string;note:string}};
const settings:Record<string,{text:string;url?:string}>={
 'derry':{text:'A fictional Maine city with streets above and a network of sewers below. Its everyday neighbourhoods connect childhood memories with the adult city.',url:novel('it')},
 'castle-rock':{text:'A small Maine town where a newly opened shop becomes a point of contact between neighbours. Picture a community at town scale, rather than a fixed collection of streets.',url:novel('needful-things')},
 'jerusalems-lot':{text:'An isolated hometown in Maine, with a house that remains a powerful landmark in Ben Mears’s memory. The description gives an orientation, not a reconstruction of its buildings.',url:novel('salems-lot')},
 'chamberlain':{text:'A fictional Maine community seen through home and high school: domestic rooms, school routines and the social world around Carrie White.',url:novel('carrie')},
 'ludlow':{text:'A rural Maine home beside a busy road, with woods and a children’s pet cemetery nearby. The road, house and tree line provide the basic orientation.',url:novel('pet-sematary')},
 'haven':{text:'A New England community with woodland close to its homes. Bobbi Anderson’s discovery begins in the woods near her house.',url:novel('tommyknockers')},
 'chesters-mill':{text:'A Maine town with a hospital, local newspaper and roads connecting it to neighbouring communities. Its sudden separation from the outside world changes the meaning of those ordinary boundaries.',url:novel('under-the-dome')},
 'little-tall-island':{text:'An island community off Maine’s coast. Water separates the settlement from the mainland; the place record provides no authoritative street plan.'},
 'tarkers-mills':{text:'A rural fictional Maine community. The record establishes the settlement and its story connection, while individual streets and buildings remain undescribed here.'},
 'harlow':{text:'A fictional Maine town associated with Jamie Morton’s childhood. This record introduces a remembered home community without assigning a canonical layout.'},
 'shawshank':{text:'A fictional state prison in Maine. Its institutional setting can be described without borrowing the architecture of a filming location.'},
 'sidewinder':{text:'A fictional Colorado town near the Overlook Hotel. Treat the town and the isolated resort as separate settings; no precise position is asserted.'},
 'overlook-hotel':{text:'A large, isolated resort in a Rocky Mountain setting, with empty guest rooms and corridors during its winter closure. The literary hotel and its real-world inspirations remain distinct.',url:novel('shining')},
 'hemingford-home':{text:'A fictional Nebraska community associated with Mother Abagail. This is a narrative destination, not a claim about a real town’s buildings or boundaries.'},
 'desperation':{text:'An isolated Nevada mining town reached from a long desert road. Heat, distance and the mine give a broad sense of the setting.',url:novel('desperation')},
 'duma-key':{text:'A Florida island setting associated with Edgar Freemantle’s painting and a coastal retreat. The record does not fix the appearance of individual houses.'},
 'mid-world':{text:'A world-scale setting along Roland’s journey. A single town plan or a modern geographic coordinate would not describe its scope.'},
 'gilead':{text:'Roland’s home barony in Mid-World. It belongs to the geography and history of the story rather than a real-world map.'},
 'calla-bryn-sturgis':{text:'A farming community in Mid-World. The rural settlement is the useful starting point; a detailed map of fields and buildings is not asserted.'},
 'cold-mountain':{text:'A fictional prison whose death-row block is called the Green Mile. The description identifies an institutional space without importing a screen set.'},
};
export function placeDossier(place:PlaceInput):TextDossierData {
 const setting=settings[place.id];
 return {kind:'place',facts:[fact(`${place.kind==='real'?'Real place':'Fictional setting'} · ${place.region}`,place.source.url,place.source.note,place.source.name)],
  orientation:setting?.text||place.summary,
  lead:undefined,note:place.kind==='real'?'Real geography and its literary use are separate claims.':'An original orientation based on the linked setting references. This is not a quoted passage, canonical map or description of a filming location.',
  ...(setting?.url?{facts:[fact(`${place.kind==='real'?'Real place':'Fictional setting'} · ${place.region}`,place.source.url,place.source.note,place.source.name),fact('Setting reference',setting.url,'Official synopsis or jacket description')]}:{})};
}
