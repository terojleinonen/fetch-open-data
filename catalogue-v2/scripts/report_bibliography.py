"""A readable review inventory from the new catalogue's reviewed batch."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
batch = json.loads((ROOT / 'reviewed/bibliography-01.json').read_text())
pilot = json.loads((ROOT / 'reviewed/pilot.json').read_text())
entities = {row['id']: row for data in (pilot, batch) for row in data['tables']['entity']}
works = {row['id']: row for data in (pilot, batch) for row in data['tables']['work']}
intake = {row['id']: row for row in json.loads((ROOT / 'intake/official-index.json').read_text())['records']}
forms = {'novel': 'Romaani', 'novella': 'Pienoisromaani', 'collection': 'Kokoelma', 'nonfiction': 'Tietokirjallisuus'}
lines = ['# Uuden teosrungon ensimmäinen erä', '', 'Tarkistettu 14.11.2026. Tämä raportti koskee uutta rinnakkaista hakemistoa, ei nykyisen sivuston teosmäärää.', '', 'Tämä on ensimmäisen erän valmistumishetken tilanne. [Uudempi kumulatiivinen raportti](bibliography-02-shorts.md) sisältää myös lyhyiden tekstien erän.', '',
         '**112 teosidentiteettiä:** 66 romaania, 25 pienoisromaania, 14 kokoelmaa ja seitsemän tietokirjallista teosta. Näihin sisältyy kaksi julkaisemattomaksi merkittyä käsikirjoitusta. Lajit noudattavat tässä vaiheessa virallista hakemistoa; The Bachman Books on tarkistettu erikseen kokoelmaksi.', '',
         '124 luettelorivistä 122 on kohdistettu teokseen, tekstiversioon, painokseen tai jatkojulkaisun osaan. Cat’s Eye ja Chinga vaativat vielä kirjallisen käsikirjoituksen ja ruututuotannon erottamisen. Kaikilla 112 teoksella on lähteistetty nimikohtainen identiteetti. Tämä ei tarkoita niiden kaikkien ensijulkaisupäivien tai kokoelmien sisällön valmistumista.', '',
         '## Teokset', '', '| Teos | Laji | Julkaisutila |', '| --- | --- | --- |']
for resolution in sorted((row for row in batch['resolutions'] if row['relation'] == 'work-identity'), key=lambda row: entities[row['work_id']]['label'].casefold()):
    work = works[resolution['work_id']]
    label = entities[work['id']]['label'].replace('|', '\\|')
    url = intake[resolution['observation_id']]['url']
    state = 'Koko käsikirjoitus julkaisematon' if work['publication_state'] == 'unpublished' else 'Julkaistu'
    lines.append(f'| [{label}]({url}) | {forms[work["form"]]} | {state} |')
lines += ['', '## Versiot, painokset ja osat', '', '| Lähteen nimike | Kohdistus | Ratkaisu |', '| --- | --- | --- |']
relations = {'edition': 'Kuvitettu painos', 'text-version': 'Tarkistettu tekstiversio', 'serial-part': 'Jatkojulkaisun osa'}
for row in batch['resolutions']:
    if row['relation'] != 'work-identity':
        observed = intake[row['observation_id']]
        lines.append(f'| [{observed["title"]}]({observed["url"]}) | {entities[row["work_id"]]["label"]} | {relations[row["relation"]]} |')
lines += ['', 'The Standin ja The Gunslingerin alkuperäiset ja tarkistetut tekstit säilyvät eri versioina. The Green Milen kuudella osalla on omat nimensä ja järjestysnumeronsa. Kuvitettujen painosten tekstin vastaavuutta ei ole päätelty ilman tekstivertailua.', '',
          '## Kokoelmat ja yhteistyöt', '',
          '26 kokoelmayhteyttä on jo lähteistetty. Kokoelmataulukoiden aakkosjärjestystä ei käsitellä painetun kirjan lukujärjestyksenä. Vielä 124 havaittua sisältölinkkiä odottaa kertomuksen erillisen identiteetin tarkistusta seuraavassa erässä. Lisäksi The Bachman Books -sivun nimeämät esseet Why I Was Bachman ja The Importance of Being Bachman ovat tarkistuslistalla.', '',
          'Yhteistyötekijät on kirjattu teoskohtaisesti. Richard Bachman on tekijänimi, ei toinen Stephen Kingin rinnalle lisätty kirjoittaja. Nightmares in the Sky -teoksessa f-stop Fitzgerald on valokuvaaja; Mid-Life Confidential -teoksessa King on yksi tekijöistä. Gwendy’s Button Box ja Gwendy’s Final Task on kirjattu yhteistyöteoksiksi Richard Chizmarin kanssa.', '',
          '## Päiväysten jatkotarkistus', '',
          'Tässä erässä ei hyväksytty uusia ensijulkaisuvuosia automaattisesti. Virallisen luettelon ja teossivujen vuosikentissä havaittiin 14 eroa. Ne ovat tarkistuskohteita, eivät sellaisenaan 14 todettua virhettä: kentät voivat koskea eri julkaisua, käsikirjoituksen vaihetta tai lähetettyä ruututuotantoa.', '',
          '| Nimike | Luettelo | Teossivu |', '| --- | --- | --- |']
dates = next(row['records'] for row in batch['openQuestions'] if row['reason'].startswith('Index and page years'))
for row in dates:
    lines.append(f'| [{row["title"]}]({row["url"]}) | {row["indexDate"]} | {row["workPageDate"]} |')
lines += ['', '## Mitä vielä puuttuu', '',
          'Koko 703 rivin lähtöluettelosta 579 odottaa käsittelyä ja kaksi on erillisessä lisäselvityksessä. Luvut sisältävät myös äänikirjoja, antologioita ja ruututuotantoja; ne eivät ole puuttuvien kirjallisten teosten lukumääriä. Seuraava kirjallinen erä koskee kokoelmien kertomuksia, muita lyhyitä tekstejä ja nimettyjä esseitä.', '',
          'Nykyinen sivusto ja sen aineisto säilyivät ennallaan. Uusi pohja sisältää yhä kolme tuntomerkeiltään lähteistettyä hahmoa ja kaksi kuvattua paikkaa; tämän erän työ kohdistui teosrunkoon.', '']
target = ROOT / 'reports/bibliography-01.md'
target.parent.mkdir(exist_ok=True)
target.write_text('\n'.join(lines))
print(str(target))
