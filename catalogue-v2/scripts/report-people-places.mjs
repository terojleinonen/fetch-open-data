import {latestReviewDate} from '../lib/review-date.mjs';
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {bootstrap,report,root} from '../lib/database.mjs';
import {publicDescriptionGroups} from '../lib/descriptions.mjs';

// Export what the PostgreSQL acceptance rules actually accept, not JSON row counts.
const db=new PGlite();
const cell=value=>String(value??'').replaceAll('|','\\|').replaceAll('\n',' ');
const kind={human:'Ihminen',animal:'Eläin',object:'Esinehahmo',collective:'Ryhmä',supernatural:'Yliluonnollinen hahmo',unknown:'Selvittämättä'};
try{
  await bootstrap(db);
  const latest=(await readdir(new URL('reviewed/',root))).filter(name=>/^people-places-\d{2}\.json$/.test(name)).sort().at(-1);
  const batch=JSON.parse(await readFile(new URL('reviewed/'+latest,root),'utf8'));
  const summary=await report(db);
  const people=(await db.query('SELECT * FROM catalogue_v2.character_readiness ORDER BY label')).rows;
  const places=(await db.query('SELECT * FROM catalogue_v2.place_readiness ORDER BY label')).rows;
  const claims=(await db.query(`SELECT a.*,w.label AS work_label,v.label AS version_label,
    aa.id IS NOT NULL AS accepted,pf.category,cr.narrative_layer,
    EXISTS (SELECT 1 FROM catalogue_v2.accepted_assertion context
      WHERE context.subject_id=a.subject_id
      AND context.predicate=CASE WHEN a.predicate='physical-feature' THEN 'appearance' ELSE 'place-appearance' END
      AND context.context_work_id=a.context_work_id
      AND context.context_version_id IS NOT DISTINCT FROM a.context_version_id
    ) AS context_supported,
    EXISTS (SELECT 1 FROM catalogue_v2.accepted_assertion context
      WHERE context.subject_id=a.subject_id AND NOT context.spoiler
      AND context.predicate=CASE WHEN a.predicate='physical-feature' THEN 'appearance' ELSE 'place-appearance' END
      AND context.context_work_id=a.context_work_id
      AND context.context_version_id IS NOT DISTINCT FROM a.context_version_id
    ) AS context_public
    FROM catalogue_v2.assertion a
    JOIN catalogue_v2.entity w ON w.id=a.context_work_id
    LEFT JOIN catalogue_v2.work_version v ON v.id=a.context_version_id
    LEFT JOIN catalogue_v2.accepted_assertion aa ON aa.id=a.id
    LEFT JOIN catalogue_v2.physical_feature pf ON pf.assertion_id=a.id
    LEFT JOIN catalogue_v2.character_role cr ON cr.appearance_assertion_id=a.id
    WHERE a.predicate IN ('appearance','physical-feature','place-appearance','environment-description')
    ORDER BY a.subject_id,a.spoiler,a.context_work_id,a.story_stage,a.id`)).rows;
  const evidence=(await db.query(`SELECT e.*,s.url,s.title,s.source_kind FROM catalogue_v2.evidence e
    JOIN catalogue_v2.source_document s ON s.id=e.source_id ORDER BY s.title,e.locator`)).rows;
  const physical=id=>claims.filter(c=>c.subject_id===id&&c.predicate==='physical-feature');
  const environments=id=>claims.filter(c=>c.subject_id===id&&c.predicate==='environment-description');
  const citations=claim=>evidence.filter(e=>e.assertion_id===claim.id).map(e=>
    `[${cell(e.title)}](${e.url}) — ${cell(e.locator)}; ${e.source_kind}, ${e.stance}. ${cell(e.scope_note)}`);
  const readyPeople=people.filter(p=>p.ready_for_physical_catalogue);
  const readyPlaces=places.filter(p=>p.ready_for_place_catalogue);
  const publicPeople=publicDescriptionGroups(claims,'physical-feature');
  const publicPlaces=publicDescriptionGroups(claims,'environment-description');
  const workCount=summary.coverage.find(row=>row.metric==='literary-work-identity').count;
  const phase=group=>[group.workLabel,group.versionLabel,group.stage].filter(Boolean).map(cell).join(' · ');
  const checkedOn=(await latestReviewDate()).split('-').reverse().map((part,i)=>i<2?String(Number(part)):part).join('.');
  const lines=[
    '# Hahmot ja paikat — nykytilanne', '',
    `Aineisto tarkistettu ${checkedOn} asti. Raportti on muodostettu uuden PostgreSQL-tietokannan hyväksyntäsääntöjen perusteella. Nykyinen sivusto käyttää tästä tietokannasta muodostettua julkista näkymää.`, '',
    `**Kumulatiivisesti ${readyPeople.length} hahmoa, joilla on lähteistettyjä näkyviä piirteitä, ja ${readyPlaces.length} paikkaa teoslinkkeineen ja ympäristökuvauksineen.** Aiemmassa laajassa erässä lisättiin ${batch.summary.newCharacters} ihmishahmoa ja ${batch.summary.newPlaces} paikkaa sekä täydennettiin ${batch.summary.existingPlacesEnriched} aiemman paikan lähdepohjaa. Edellisen erän määrät olivat ${batch.summary.startingReadyCharacters} ja ${batch.summary.startingReadyPlaces}. Kirjallisia identiteettejä on ${workCount} ja kirjojen sisältöyhteyksiä ${summary.collectionLinks}.`, '',
    `Hahmojen jakauma: ${summary.characterKinds.map(row=>`${kind[row.character_kind].toLowerCase()} ${row.count}`).join(', ')}. Paikoista ${summary.placeKinds.find(row=>row.place_kind==='fictional').count} on kuvitteellisia ja yksi on todellinen kaupunki, Boston, Cell-romaanin ympäristönä.`, '',
    'Aiemman laajan erän hahmot tulevat teoksista Billy Summers, The Institute, The Shining, Finders Keepers, Pet Sematary, Salem’s Lot, Revival, Mr. Mercedes, 11/22/63 ja Apt Pupil. Mukana on sekä pää- että sivuhahmoja. Apt Pupil -hahmot liittyvät pienoisromaaniin, joka kuuluu Different Seasons -kokoelmaan; erillisestä painoksesta ei luotu uutta teosta.', '',
    `Hahmojen tarkistettuja teos-/versioesiintymiä on ${summary.literaryAppearances}; tämä ei vielä ole täydellinen esiintymäluettelo. Bill Hodgesilla on nyt linkit kaikkiin kolmeen trilogian romaaniin. Mr. Mercedes -teoksen ruumiinrakennetta ei siirretty kahteen muuhun kirjaan.`, '',
    `**Kuvausten syvyys:** ${summary.descriptionDepth.single_category} hahmolla on yhdessä tarkistetussa tarinavaiheessa yksi näkyvien piirteiden luokka; ${summary.descriptionDepth.multiple_categories_in_one_stage} hahmolla useampia. ${summary.descriptionDepth.protected_traits_only} hahmon hyväksytyt piirteet on tässä vaiheessa kokonaan spoilerisuojattu. Nämä luvut eivät tarkoita täydellisiä henkilökuvia. Eri teosten, tekstiversioiden tai elämänvaiheiden piirteitä ei yhdistetä kattavamman näköiseksi kuvaukseksi.`, '',
    'Kaikki tämän erän hyväksytyt kuvaukset ovat viitetarkistettuja (reference-reviewed). Mukana on virallisia hakemistotekstejä, kustantajien julkisia lukunäytteitä ja nimettyjä kirjallisia analyyseja. Kokonaisten kirjojen alkutekstitarkistusta ei ole tehty. Ikää, ammattia tai näyttelijän ulkonäköä ei lasketa näkyväksi tuntomerkiksi. Sanamuodot ovat lyhyitä omia faktakuvauksia.', '',
    `${summary.descriptionDepth.awaiting_physical_evidence} hahmolta puuttuu vielä hyväksytty ulkonäkökuvaus. Osa on lähteistettyjä esiintyjiä ilman tuntomerkkejä, osa tutkimusvihjeitä. Niitä ei lasketa yllä olevaan tuntomerkkitavoitteen määrään. Yhden paikan ympäristökuvaus on edelleen avoin.`, '',
    '## Aloitetut teoskohtaiset henkilögalleriat', '',
    'Kaikki alla olevat valikoimat ovat osittaisia. Roolit ovat toimituksellisia; tuntomerkkien valmius arvioidaan erikseen. Sisäisen fiktion henkilö kuuluu kokonaismäärään mutta ei automaattisesti pää- tai sivuhenkilöihin.', '',
    '| Teos | Hahmoja | Päähenkilöitä | Sivuhenkilöitä | Sisäisen fiktion henkilöitä |', '| --- | --- | --- | --- | --- |',
    ...summary.castCoverage.map(row=>`| ${cell(row.label)} | ${row.characters} | ${row.primary_characters} | ${row.supporting_characters} | ${row.embedded_characters} |`), '',
    '## Hahmot', '',
    'Taulukko näyttää vain ilman spoilerimerkintää hyväksytyt piirteet. Tarkat lähdekohdat, tarinavaiheet ja suojatut tiedot ovat avattavissa alempana.', '',
    '| Hahmo | Teos, tekstiversio ja tarinavaihe | Julkinen tuntomerkki |', '| --- | --- | --- |',
  ];
  for(const p of readyPeople){
    const groups=publicPeople.filter(group=>group.subjectId===p.id);
    for(const group of groups)lines.push(`| ${cell(p.label)} | ${phase(group)} | ${cell(group.descriptions.join(' '))} |`);
    if(!groups.length)lines.push(`| ${cell(p.label)} | Suojattu tarinavaihe | Piirteet suojattu; avaa tietue alta. |`);
  }
  lines.push('', '### Esiintymä tarkistettu, tämän teoksen tuntomerkit vielä avoimia', '',
    'Esiintymälinkki ei yksin anna oikeutta täydentää teoksen ulkonäkökuvausta toisesta kirjasta. Taulukossa ovat vain julkisiksi merkityt esiintymät.', '',
    '| Hahmo | Teos | Kerronnan taso | Esiintymän lähde |', '| --- | --- | --- | --- |');
  for(const a of claims.filter(c=>c.predicate==='appearance'&&c.accepted&&!c.spoiler)){
    const hasFeature=physical(a.subject_id).some(f=>f.accepted&&f.context_supported&&f.context_work_id===a.context_work_id&&f.context_version_id===a.context_version_id);
    if(hasFeature)continue;
    const person=people.find(p=>p.id===a.subject_id);
    const citation=evidence.find(e=>e.assertion_id===a.id&&e.stance==='supports');
    lines.push(`| ${cell(person.label)} | ${cell(a.work_label)} | ${cell(a.narrative_layer==='embedded-story'?'Tarinan sisäinen fiktiivinen henkilö':a.narrative_layer==='outer-story'?'Varsinainen tarina':'Ei luokiteltu')} | [${cell(citation.title)}](${citation.url}) — ${cell(citation.locator)} |`);
  }
  lines.push('', '## Paikat', '',
    'Kaupunki, alue ja sen sisällä oleva rakennus ovat eri paikkatason tietueita. Esimerkiksi Mohaine Desert ja Way Station eivät ole kaksi kaupunkia. Niiden ympäristökuvaus on vielä pelkkä maantieteellinen rajaus; rakennustapa, värit, mittakaava ja sisustus odottavat lisälähteitä. Myös Cold Mountainin kuvaus on toistaiseksi laitostason esittely.', '',
    '| Paikka | Teos, tekstiversio ja tarinavaihe | Lähteistetty ympäristö |', '| --- | --- | --- |');
  for(const p of readyPlaces){
    for(const group of publicPlaces.filter(group=>group.subjectId===p.id))lines.push(`| ${cell(p.label)} | ${phase(group)} | ${cell(group.descriptions.join(' '))} |`);
  }
  lines.push('', 'Marsten Housella on nyt myös englanninkielinen kustantajanäyte aiemman saksankielisen Brennen muss Salem -lukunäytteen rinnalla. Saksankielisen kuvauksen versiorajaus säilyi. Lähteet eivät ole kaikkien painosten tekstivertailu. Overlookin ympäristöä täydennettiin romaanin pohjapiirroskeskustelun kuvauksella.', '',
    'Olivia Trelawneyn silmien punoitus on merkitty haastattelutilanteen tilapäiseksi havainnoksi; se ei tarkoita silmien väriä. Morris Bellamyn nuoruuden tuntomerkkejä ei siirretty myöhempään vankilasta vapautumisen vaiheeseen. Charles Jacobsin ja Jamie Mortonin uudet tietueet sisältävät vielä vain vaatetuksen. Revivalin Peaceable Lake on lukunäytteessä pienoismalli; sitä ei lisätty maantieteelliseksi järveksi.', '',
    '## Tarkat lähteet ja suojatut tarinavaiheet', '',
    'Avattavissa tietueissa voi olla juonipaljastuksia. Tietokantaan tallennettu spoilerimerkintä koskee yksittäistä väitettä; julkista kuvausta rakennettaessa myös tarinavaihe on pidettävä saman suojauksen sisällä.', '');
  for(const p of [...people,...places]){
    const descriptions=p.character_kind?physical(p.id):environments(p.id);
    lines.push(`<details><summary>${cell(p.label)} — lähteet ja tarinavaiheet</summary>`, '');
    for(const c of descriptions){
      lines.push(`- **${c.accepted&&c.context_supported?'Viitetarkistettu':'Tutkimusvihje'}${c.spoiler?' · SPOILERI':''}:** ${cell(c.value_text)} ${c.category?`(${c.category})`:''}`,
        `  Teos: ${cell(c.work_label)}. Tarinavaihe: ${cell(c.story_stage||'Ei yksilöity koe-erässä.')}`);
      if(c.version_label)lines.push(`  Tekstiversio: ${cell(c.version_label)}.`);
      for(const citation of citations(c))lines.push(`  Lähde: ${citation}`);
    }
    lines.push('', '</details>', '');
  }
  lines.push('## Avoimet asiat ja seuraava erä', '',
    '- Nick Androsin version mukaan rajattu tuntomerkki, Dud Rogersin fyysinen piirre ja The Barrensin tarkempi maastokuvaus odottavat riippumatonta kirjallista lähdettä. Ne eivät kasvata hyväksyttyä määrää.',
    '- Jake Chambersin ja Mohaine/Way Station -ympäristön virallinen opas ei yksilöi The Gunslingerin tekstiversiota. Versiota ei arvattu.',
    '- Tom Billingsleyn nimen virallinen hakemistorivi ja Einstein-ristiviite eroavat yhden kirjaimen verran. Lähdekohta ja rajaus säilyvät; Desperation-romaanin samannimistä hahmoa ei yhdistetty tähän.',
    '- Leland Gauntille ei annettu pysyvää silmien väriä. Lähde kuvaa sitä havainnoijasta riippuvaksi; yksittäisen värin valitseminen vääristäisi kuvausta.',
    '- Seuraavaksi kasvatetaan erityisesti ihmishahmojen ja useamman näkyvän piirteen kuvausten osuutta. Yhden piirteen sivuhahmot, ryhmät ja eläimet eivät yksin osoita 150–400 kattavan hahmokuvauksen saatavuutta.',
    '- Bibliografian käsittelemättömät lähdehavainnot, yhteistyöt ja julkaisemattomat jatkavat omassa tutkimusjonossaan. Elokuvat, TV-tuotannot ja jaksot ovat seuraava erillinen sisältökokonaisuus.', '',
    '## Toistaminen ja tarkistus', '',
    '`python3 catalogue-v2/scripts/build_people_places_second_batch.py` tuottaa tämän käsin tarkistetun päätöserän. Se ei tee uutta lähdetarkistusta. `pnpm catalogue:v2:prepare` lisää erän erilliseen paikalliseen PostgreSQL-moottoriin. `pnpm catalogue:v2:report:people` muodostaa uusimman erän raportin tietokannan sääntöjen perusteella ja säilyttää aiemman raporttitiedoston.', '',
    'Tietokantatestit tarkistavat muun muassa yhteisövihjeiden jäämisen hyväksyttyjen määrien ulkopuolelle, Ben Hanscomin elämänvaiheiden eron, Nick Androsin versionrajauksen, käännöslähteen kohdistuksen sekä sen, ettei kuvaussyvyys kasva eri tarinavaiheiden tietoja yhdistämällä. Vanhan sivuston aineiston tarkistussummat tarkistetaan testeissä ennen ja jälkeen ajon.', '',
    '[Bibliografian 292 tekstin luettelo](bibliography-02-shorts.md) · [Uuden hakemiston toimintaperiaatteet](../README.md)', '',
  );
  const target=new URL('reports/people-places-current.md',root);
  await writeFile(target,lines.join('\n'));
  console.log(target.pathname);
  console.log(JSON.stringify({characters:readyPeople.length,places:readyPlaces.length,depth:summary.descriptionDepth},null,2));
}finally{await db.close();}
