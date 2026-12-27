export const characterPortraits=[
 {slug:'annie-wilkes',name:'Annie Wilkes',label:'A respectable face.',note:'An ordinary portrait becomes an invented police-archive study. The composition does not establish an arrest in the source story.',href:'/characters/annie-wilkes'},
 {slug:'danny-torrance',name:'Danny Torrance',label:'A child. A different reflection.',note:'The same ordinary face; a quiet change behind the shoulder. A visual interpretation without a plot resolution.',href:'/characters/danny-torrance'},
 {slug:'roland-deschain',name:'Roland Deschain',label:'The traveller stays. The world changes.',note:'The same person and pose, with another landscape behind him. An editorial character study.',href:'/characters/roland-deschain'},
 {slug:'leland-gaunt',name:'Leland Gaunt',label:'The dealer. The bargain.',note:'A welcoming antique dealer becomes an unsettling presence. A freely imagined face, not an actor likeness.',href:'/characters/leland-gaunt',visualKind:'portrait'},
 {slug:'wendigo',name:'Wendigo',label:'The forest keeps a second shape.',note:'An invented librarian’s manuscript. Branches become a presence; this is not a historical or Indigenous artifact.',href:'/characters/wendigo',visualKind:'manuscript'},
 {slug:'mother-of-the-null',name:'Mother of the Null',label:'A shelter. An absence.',note:'An abstract ink-and-wax interpretation of protection turning into a void. No definitive anatomy is implied.',href:'/characters/mother-of-the-null',visualKind:'abstract'},
 {"slug": "margaret-white", "name": "Margaret White", "label": "The house. The rules.", "note": "A freely imagined paired interpretation. Face, setting, light and symbolic details are artistic choices.", "href": "/characters/margaret-white", "visualKind": "portrait"},
 {"slug": "henry-bowers", "name": "Henry Bowers", "label": "The boy. The pressure.", "note": "A freely imagined paired interpretation. Face, setting, light and symbolic details are artistic choices.", "href": "/characters/henry-bowers", "visualKind": "portrait"},
 {"slug": "charlie-mcgee", "name": "Charlie McGee", "label": "The child. The warmth.", "note": "A freely imagined paired interpretation. Face, setting, light and symbolic details are artistic choices.", "href": "/characters/charlie-mcgee", "visualKind": "portrait"},
 {"slug": "george-stark", "name": "George Stark", "label": "The author. The double.", "note": "A freely imagined paired interpretation. Face, setting, light and symbolic details are artistic choices.", "href": "/characters/george-stark", "visualKind": "portrait"},
 {"slug": "kurt-barlow", "name": "Kurt Barlow", "label": "The guest. The hunger.", "note": "A freely imagined paired interpretation. Face, setting, light and symbolic details are artistic choices.", "href": "/characters/kurt-barlow", "visualKind": "portrait"},
 {"slug": "blaine-the-mono", "name": "Blaine the Mono", "label": "The machine. The intention.", "note": "A freely imagined paired interpretation. Face, setting, light and symbolic details are artistic choices.", "href": "/characters/blaine-the-mono", "visualKind": "technical"},
] as const;
export type CharacterPortraitSlug=typeof characterPortraits[number]['slug'];
export function portraitForHref(href:string){return characterPortraits.find(p=>href===`/characters/${p.slug}`)}
export function portraitImageSet(slug:CharacterPortraitSlug,theme:'light'|'dark',size:'large'|'small'){
 const base=`/art/character-studies/${slug}-${theme}-${size}`;
 return `image-set(url("${base}.avif") type("image/avif"),url("${base}.webp") type("image/webp"))`;
}
