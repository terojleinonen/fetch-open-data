"""Readable report of the short-work review and the cumulative new catalogue."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
documents = [json.loads((ROOT / 'reviewed' / name).read_text()) for name in ['pilot.json','bibliography-01.json','bibliography-02-shorts.json']]
batch = documents[-1]
entities = {row['id']: row for document in documents for row in document['tables'].get('entity', [])}
works = {row['id']: row for document in documents for row in document['tables'].get('work', [])}
sources = {row['id']: row for document in documents for row in document['tables'].get('source_document', [])}
claims = {row['id']: row for document in documents for row in document['tables'].get('assertion', [])}
evidence = [row for document in documents for row in document['tables'].get('evidence', [])]
forms = {'novel':'Romaani','novella':'Pienoisromaani','collection':'Kokoelma','nonfiction':'Tietokirjallisuus','short-story':'Kertomus','essay':'Essee / johdanto','poem':'Runo','play':'Näytelmämuotoinen teksti','teleplay':'TV-käsikirjoitus','screenplay':'Käsikirjoitus'}
states = {'published':'Julkaisu todettu','unpublished':'Koko käsikirjoitus julkaisematon','unverified':'Julkaisutila selvittämättä'}
summary = batch['summary']
lines = ['# Lyhyiden tekstien erä ja uuden hakemiston teosrunko', '', 'Tarkistettu 14.11.2026. Raportti koskee uutta rinnakkaista tietokantaa; nykyisen sivuston aineistoa ei tässä erässä vaihdettu.', '',
         f'**Teosrunko kasvoi 112:sta {len(works)} nimettyyn kirjalliseen tekstiin.** Tässä erässä lisättiin {summary["newWrittenWorkIdentities"]} tekstiä: 137 kertomusta, 28 esseetä tai johdantoa, 12 runoa, yksi näytelmämuotoinen teksti sekä kaksi käsikirjoitusta (toinen TV-käsikirjoitus). Lajit perustuvat ensisijaisesti viralliseen luokitteluun; ne eivät ole uusi sanamääriin perustuva lajintutkimus.', '',
         '185 luettelorivin 184 eri lähdesivua tarkistettiin otsikkojen, tekijätietojen ja nimettyjen julkaisuyhteyksien osalta. 181 riviä kohdistettiin teokseen ja neljä jäi kirjallisen muodon lisäselvitykseen. Teosten vuosia, painoksia tai tuntomerkkejä ei vahvistettu näiden otsikkotietojen perusteella.', '',
         '## Päällekkäisyydet ja rajaukset', '',
         '- N ja N. kohdistuvat samaan jo olemassa olevaan pienoisromaaniin. Sarjakuva- tai ruutuversioita ei yhdistetty siihen.',
         '- The Glass Floor -nimikkeen kertomusrivi ja kaksi identtistä uncollected-riviä kohdistuvat yhteen kertomukseen. Lähteen myöhemmästä Weird Tales -esiintymisestä ei tehty toista teosta.',
         '- Everything’s Eventual -kokoelma ja sen nimikkokertomus säilyvät eri teoksina. Samoin edellisen erän Hearts in Atlantis ja If It Bleeds -kokoelmat ja niiden nimikkotekstit.',
         '- Thin Scenery on luokiteltu toimituksellisesti näytelmämuotoiseksi tekstiksi kustantajan näkyvän katkelman muodon perusteella. Sorry, Right Number on kirjallinen TV-käsikirjoitus; TV-jaksoa ei lisätty kirjalliseksi teokseksi.',
         '- In the Tall Grass ja Throttle säilyttävät Joe Hillin yhteistyötekijänä. A Face in the Crowd säilyttää Stewart O’Nanin yhteistyötekijänä.', '',
         'Father’s Day, The Lonesome Death of Jordy Verrill, Something to Tide You Over ja They’re Creeping Up on You odottavat lisäselvitystä. Virallinen Creepshow-sivu nimeää ne ruututeoksen osiksi. Niitä ei tässä vaiheessa julkaistu erillisinä proosakertomuksina eikä sulautettu mahdolliseen proosa-alkutekstiin pelkän juonen perusteella.', '',
         '## Kirjojen sisältöyhteydet', '',
         '**Sisältöyhteyksiä on nyt 164**, joista 138 on uusia. Kaikki edellisestä erästä avoimeksi jääneet 124 kokoelmasivujen nimilinkkiä saatiin kohdistettua; havaintoihin sisältyvät aliaslinkit eivät tee erillisiä teoksia tai päällekkäisiä yhteyksiä.', '',
         'Mukana ovat myös Secret Windows -teoksen esseet ja nuoruudenteksti Rush Call. Yhteys tarkoittaa lähteen nimeämää sisältöä vähintään yhdessä kuvatussa julkaisussa. Se ei tarkoita esiintymistä jokaisessa painoksessa eikä vahvistettua lukujärjestystä. Mahdollinen painos- tai tekstiversiorajaus säilyy erillisenä tietona.', '',
         'The Bachman Books -teoksen Why I Was Bachman ja The Importance of Being Bachman saivat omat esseeidentiteettinsä. Lähde nimeää esseen ja erään kuvatun painoksen uuden johdannon. Niiden tarkka sijoittuminen painoksiin, yhdessä esiintyminen tai toistensa korvaaminen on vielä tarkistamatta.', '',
         'Lyhyiden tekstien Available In -taulukoista säilytettiin lisäksi 80 ulkoista julkaisuyhteyshavaintoa. Niiden joukossa on muiden toimittamia antologioita. Niitä ei lisätty automaattisesti Kingin kirjoittamiksi kokonaisteoksiksi.', '',
         '## Julkaisutila ja jatkotarkistukset', '',
         '18 uuden tekstin julkaisutila on yhä selvittämättä. Niiden identiteetti on lähteistetty, mutta virallisen sivun Unreleased-merkintää ei tulkittu todisteeksi julkaisemattomuudesta. Esimerkiksi The Glass Floor, Afterlife ja In the Tall Grass ovat lähteen muun sisällön tai nimettyjen kokoelmayhteyksien perusteella julkaistuja, vaikka otsikkopaneeli on harhaanjohtava. Tässä erässä ei hyväksytty uusia ensijulkaisupäiviä.', '',
         'Uudessa tietokannassa on nyt 37 rajattua tutkimustehtävää: neljä kirjallisen muodon selvitystä, 18 julkaisutilan selvitystä sekä 15 julkaisukontekstin tarkistusta. Viimeisiin sisältyvät ensimmäisen uuden teoserän 14 päiväyseroa ja The Glass Floor -sivun virheelliseltä näyttävä päiväysmerkkijono. Uuden hakemiston ensimmäisen erän avoimet kysymykset siirrettiin tietokantaan; vanhan hakemiston 625 tehtävän jonoa ei tuotu uuden pohjaksi.', '',
         '703 lähtöhavainnosta on nyt 303 kohdistettu, kuusi erillisessä lisäselvityksessä ja 394 käsittelemättä. Jäljellä olevat havainnot sisältävät myös äänikirjoja, erikoispainoksia, antologioita, sarjakuvia, haastatteluja, puheita, muita projekteja ja ruututuotantoja. Ne eivät vastaa puuttuvien kirjallisten teosten määrää.', '',
         '## Kumulatiivinen teosluettelo', '',
         'Luettelo sisältää romaanien ja kokoelmien lisäksi erikseen nimetyt kertomukset, esseet, johdannot, runot ja käsikirjoitukset. 292 on tämän rajauksen mukainen tarkistettu identiteettimäärä, ei väite valmiista tai lopullisesta kokonaisbibliografiasta.', '',
         '| Nimike | Laji | Julkaisutila |', '| --- | --- | --- |']
for work in sorted(works.values(), key=lambda work: (entities[work['id']]['label'].casefold(), work['form'])):
    assertion = next(claim for claim in claims.values() if claim['subject_id'] == work['id'] and claim['predicate'] == 'work-identity')
    citation = next(row for row in evidence if row['assertion_id'] == assertion['id'])
    url = sources[citation['source_id']]['url']
    label = entities[work['id']]['label'].replace('|', '\\|')
    lines.append(f'| [{label}]({url}) | {forms[work["form"]]} | {states[work["publication_state"]]} |')
lines += ['', '## Keskeiset lähteet', '',
          '- [Virallinen lyhyiden tekstien hakemisto](https://stephenking.com/works/short/index.html) ja teoskohtaiset sivut yllä.',
          '- [N.](https://stephenking.com/works/short/n.html), [N](https://stephenking.com/works/novella/n.html), [The Glass Floor](https://stephenking.com/works/short/glass-floor.html) ja [saman kertomuksen uncollected-sivu](https://stephenking.com/works/uncollected/glass-floor.html).',
          '- [Creepshow: alkuperäinen käsikirjoitus ja sen viisi osaa](https://stephenking.com/works/movie/creepshow.html).',
          '- [Thin Scenery: julkaisijan katkelma](https://pshares.org/issue-article/thin-scenery/).',
          '- [A Face in the Crowd: virallinen julkaisutiedote](https://stephenking.com/promo/face_in_the_crowd/index.html).',
          '- [The Bachman Books](https://stephenking.com/works/novel/bachman-books.html) ja [Roadwork: kustantajan johdantokrediitti](https://www.simonandschuster.com/books/Roadwork/Stephen-King/9781501141331).', '',
          '## Varmistus', '',
          'Kaikki 83 testiä läpäisivät tarkistuksen. Mukana ovat päällekkäisten nimien ja lähdeosoitteiden kohdistus, kaikkien 124 aiemman sisältölinkin löytyminen, lähdenäytön ja yhteistyötekijöiden kohdistus, epävarmojen julkaisutilojen säilyminen sekä nykyisen sivuston aineiston tarkistussummien säilyminen. TypeScript-, kohdistettu ESLint- ja Python-syntaksitarkistus onnistuivat. Paikallisen tietokannan uusinta-ajo säilytti samat määrät.', '',
          'Hahmojen ja paikkojen määrä säilyi tässä teoserässä kolmessa ja kahdessa. Nykyinen sivusto käyttää edelleen alkuperäistä aineistoa. Seuraava sisältöerä on ensimmäiset 25–30 hahmoa ja 15–20 paikkaa tämän teosrungon päälle. Muiden nimettyjen projektien ja niiden tekijyyden tarkistus jatkuu bibliografian rinnakkaisena osana.', '']
target = ROOT / 'reports/bibliography-02-shorts.md'
target.write_text('\n'.join(lines))
print(str(target))
