export type Certainty = 'canon' | 'reference' | 'theory';
export const labels = { canon: 'Canon', reference: 'Reference', theory: 'Theory' };
export const worlds = [
 {slug:'dark-tower',name:'Dark Tower',subtitle:'Axis of all worlds',image:'/art/places/mid-world-v1.webp',type:'canon' as Certainty,x:50,y:47,description:'The Tower stands at the centre of The Dark Tower’s cosmology. The beams that sustain its worlds, and the forces threatening them, connect Roland’s journey to other stories.',books:['The Gunslinger','The Dark Tower'],characters:['Roland Deschain','Crimson King']},
 {slug:'derry',name:'Derry',subtitle:'Maine • a familiar world',image:'/art/places/derry-v1.webp',type:'reference' as Certainty,x:19,y:33,description:'Derry is the setting of It and Insomnia, among other stories. Place references and Insomnia’s character connections offer different kinds of bridges to the Tower.',books:['It','Insomnia'],characters:['Pennywise','Patrick Danville']},
 {slug:'mid-world',name:'Mid-World',subtitle:'A world that has moved on',image:'/art/places/gilead-v1.webp',type:'canon' as Certainty,x:72,y:24,description:'Roland’s home world: fading kingdoms, ancient technology and the paths of the beams. Gilead and the Calla are places within this world.',books:['The Gunslinger','Wolves of the Calla'],characters:['Roland Deschain','Father Callahan']},
 {slug:'territories',name:'Territories',subtitle:'The other side of The Talisman',image:'/art/places/mid-world-v1.webp',type:'canon' as Certainty,x:79,y:66,description:'The parallel world of The Talisman, with links to Tower mythology developed further in Black House. Both novels were written by Stephen King and Peter Straub.',books:['The Talisman','Black House'],characters:['Jack Sawyer','Parkus']},
 {slug:'todash',name:'Todash',subtitle:'Between worlds',image:'/art/entity-placeholders/antagonist-void-v1.webp',type:'canon' as Certainty,x:29,y:77,description:'The darkness between worlds belongs to The Dark Tower’s cosmology. This does not establish that every unexplained creature in King’s fiction comes from Todash.',books:['Song of Susannah','The Dark Tower'],characters:['Ka-tet']},
 {slug:'alternatives',name:'Alternate worlds',subtitle:'Echoes and possibilities',image:'/art/universe-road.webp',type:'theory' as Certainty,x:13,y:59,description:'An interpretive region of this atlas. Placing every story within one cosmology is a fan hypothesis, not an established claim in this prototype.',books:['The Mist'],characters:['Unknown creatures']}
];
export const atlasSources = [
 {id:'hearts-collection',title:'Hearts in Atlantis · collection (1999)',kind:'Primary work / official collection catalogue',url:'https://stephenking.com/works/collection/hearts-in-atlantis.html'},
 {id:'low-men',title:'Low Men in Yellow Coats (1999)',kind:'Primary work / official story catalogue',url:'https://stephenking.com/works/novella/low-men-in-yellow-coats.html'},
 {id:'talisman',title:'The Talisman (1984)',kind:'Primary work / official catalogue',url:'https://stephenking.com/works/novel/talisman.html'},
 {id:'tower-series',title:'The Dark Tower series',kind:'Primary works',url:'https://stephenking.com/darktower/'},
 {id:'black-house',title:'Black House (2001)',kind:'Primary work / official catalogue',url:'https://stephenking.com/works/novel/black-house.html'},
 {id:'susannah',title:'Song of Susannah (2004)',kind:'Primary work / official catalogue',url:'https://stephenking.com/works/novel/dark-tower-song-of-susannah.html'},
 {id:'connections',title:'The Dark Tower: Connections',kind:'Official reference guide',url:'https://stephenking.com/darktower/connections/index.html'},
 {id:'insomnia',title:'Insomnia (1994)',kind:'Primary work / official catalogue',url:'https://stephenking.com/works/novel/insomnia.html'},
 {id:'tower-vii',title:'The Dark Tower (2004)',kind:'Primary work / official catalogue',url:'https://stephenking.com/darktower/book/the_dark_tower_vii.html'},
 {id:'salems-lot',title:'’Salem’s Lot (1975)',kind:'Primary work / official catalogue',url:'https://stephenking.com/works/novel/salems-lot.html'},
 {id:'calla',title:'Wolves of the Calla (2003)',kind:'Primary work / official catalogue',url:'https://stephenking.com/works/novel/dark-tower-wolves-of-the-calla.html'},
];
export type AtlasConnection = {id:string;relation:string;sourceIds:string[];from:string;to:string;type:Certainty;claim:string;source:string;spoiler?:boolean};
export const connections: AtlasConnection[] = [
 {id:'ted-brautigan-return',relation:'Character appearance',sourceIds:['low-men','tower-vii','connections'],from:'Ted Brautigan',to:'Dark Tower',type:'canon',claim:'Ted Brautigan appears in Low Men in Yellow Coats, collected in Hearts in Atlantis, and in the seventh Dark Tower novel. This claim concerns the named story, not the separate Hearts in Atlantis title novella or its film adaptation.',source:'Low Men in Yellow Coats (1999); The Dark Tower (2004); official Connections guide',spoiler:true},
 {id:'territories-reference',relation:'Place reference',sourceIds:['talisman','black-house','connections'],from:'Territories',to:'Dark Tower',type:'reference',claim:'The official Connections guide identifies the Territories as a setting in The Talisman and Black House, and records their mention in The Waste Lands. A place reference does not establish that the Territories and Mid-World are identical.',source:'Official Dark Tower Connections guide / Black House and The Talisman sections'},
 {id:'roland-journey',relation:'Journey',sourceIds:['tower-series'],from:'Mid-World',to:'Dark Tower',type:'canon',claim:'Roland’s journey towards the Tower is the central thread of the series.',source:'The Dark Tower series'},
 {id:'black-house-tower',relation:'Cosmological connection',sourceIds:['black-house', 'connections'],from:'Territories',to:'Dark Tower',type:'canon',claim:'Black House connects Jack Sawyer’s story to forces threatening the Tower and its beams.',source:'Black House (2001)',spoiler:true},
 {id:'todash-between-worlds',relation:'Cosmology',sourceIds:['susannah', 'connections'],from:'Todash',to:'Dark Tower',type:'canon',claim:'Todash is part of the cosmology between the Tower’s worlds.',source:'Song of Susannah (2004)'},
 {id:'derry-reference',relation:'Place reference',sourceIds:['connections'],from:'Derry',to:'Dark Tower',type:'reference',claim:'Derry is mentioned in The Dark Tower novels. A place name alone does not establish that every Derry story shares the same continuity.',source:'Official Dark Tower Connections guide'},
 {id:'patrick-danville-return',relation:'Character appearance',sourceIds:['insomnia', 'tower-vii', 'connections'],from:'Patrick Danville',to:'Dark Tower',type:'canon',claim:'Patrick Danville from Insomnia also appears in The Dark Tower.',source:'Insomnia (1994); The Dark Tower (2004)',spoiler:true},
 {id:'callahan-return',relation:'Character appearance',sourceIds:['salems-lot', 'calla', 'connections'],from:'Father Callahan',to:'Mid-World',type:'canon',claim:'The priest from Salem’s Lot returns in Wolves of the Calla.',source:'’Salem’s Lot (1975); Wolves of the Calla (2003)',spoiler:true},
 {id:'mist-todash-theory',relation:'Reader interpretation',sourceIds:[],from:'Alternate worlds',to:'Todash',type:'theory',claim:'Connecting the creatures in The Mist to Todash is a fan interpretation in this example. No confirming source is supplied.',source:'Example theory • no confirming source'}
];
export const chronology = [
 {year:1975,title:'’Salem’s Lot',note:'Father Callahan’s original story.',world:'Mid-World'},
 {year:1982,title:'The Gunslinger',note:'Roland’s journey begins in book form.',world:'Dark Tower'},
 {year:1984,title:'The Talisman',note:'Jack Sawyer and the Territories. Co-written with Peter Straub.',world:'Territories'},
 {year:1986,title:'It',note:'Derry in its own story; a setting does not prove shared continuity.',world:'Derry'},
 {year:1994,title:'Insomnia',note:'Derry meets the mythology of the Tower.',world:'Derry'},
 {year:1999,title:'Hearts in Atlantis (Collection)',note:'The collection contains Low Men in Yellow Coats; the character connection is attached to that story.',world:'Original collection'},
 {year:2001,title:'Black House',note:'The Talisman’s sequel develops the connections.',world:'Territories'},
 {year:2003,title:'Wolves of the Calla',note:'A familiar face from another story.',world:'Mid-World'},
 {year:2004,title:'The Dark Tower',note:'The seventh volume gathers the threads of the journey.',world:'Dark Tower'}
];

export const libraryWorkLinks: Record<string,string> = {'Hearts in Atlantis (Collection)':'hearts-in-atlantis-collection','’Salem’s Lot':'salem-s-lot','Insomnia':'insomnia','It':'it','The Gunslinger':'the-dark-tower-the-gunslinger','The Dark Tower':'the-dark-tower','The Talisman':'the-talisman','Black House':'black-house','Wolves of the Calla':'the-dark-tower-wolves-of-the-calla','Song of Susannah':'the-dark-tower-song-of-susannah'};
