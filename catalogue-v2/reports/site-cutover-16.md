# Sivuston vaihto uuteen tietokantaan

14.11.2026. Sivuston teos-, hahmo-, esiintymä-, paikka-, kokoelma- ja ruututuotantotiedot tulevat nyt uudesta PGlite/PostgreSQL-tietokannasta. Vanhoja `data/*.json`-tiedostoja ei lueta sivuston aktiivisessa riippuvuusketjussa eikä niitä käytetä varalukuna.

## Käytössä oleva aineisto

| Sisältö | Tietueita |
| --- | ---: |
| Kirjalliset teosidentiteetit | 292 |
| Hahmoidentiteetit | 124 |
| Hahmot, joilla vähintään yksi hyväksytty näkyvä piirre | 59 |
| Paikat | 36 |
| Paikat, joilla hyväksytty ympäristökuvaus ja teosyhteys | 35 |
| Ruututuotannot | 84 |
| Kansi- ja painoskuvat | 120 |
| Julisteet | 83 |

Kokoelmien 164 sisältöyhteyttä säilyvät. Esiintymät ja piirteet hyväksytään edelleen erikseen. Julkisesta näkymästä poistetaan spoilerisuojatut esiintymät ja niihin sidotut piirteet. Hahmojen ja paikkojen aiempia profiilitekstejä, ammateista pääteltyjä piirteitä, karttakoordinaatteja, palkintotietoja ja tarkistamattomia kirja–elokuva-yhteyksiä ei palautettu vanhasta hakemistosta.

## Kuvien siirto

Kannet kohdistettiin yksikäsitteisillä virallisilla teososoitteilla ja seitsemällä erikseen määritellyllä nimi-/versioaliaksella. Mustan tornin osanumerolliset nimet ja The Standin laajennettu laitos eivät luo uusia teoksia. Kansikuva ei varmista sen ISBN:n tai painoksen bibliografisia tietoja.

TMDB-tuotannoille tarkistettiin vanhan otsikon, vuoden ja media-alan yhteensopivuus. Samannimiset uusintafilmatisoinnit säilyvät eri tuotantoina. Life of Chuckin vuoden 2024 ensi-ilta ja vuoden 2025 teatterilevitys varmistettiin [virallisesta elokuvasivusta](https://stephenking.com/works/movie/life-of-chuck.html). Muut TMDB-tiedot ovat aiemmin haettuja lähdetietoja; niitä ei esitetä tämän päivän API-hakuna.

Kaksi novellikantta ja 12 ruututietuetta jäivät siirron ulkopuolelle. Esimerkiksi vuoden 2020 The Standin vanha TMDB-osuma oli vuoden 1994 sarja, ja Fairy Tale -sarjan King-yhteys jäi osoittamatta. Yksittäiset jaksot eivät muutu elokuviksi tai itsenäisiksi sarjoiksi pelkän vanhan otsikon perusteella. [Tarkka siirtokartoitus ja poisjätöt](media-import-14.json).

Kaikki 203 kansi- ja julistetiedostoa ovat sivuston omassa `public/art/catalogue-v2/`-hakemistossa. Tiedostoja ei muokattu. Alkuperäiset kuva- ja lähdeosoitteet, palvelu, tekijämerkintä, kohdistuksen peruste, tiedoston koko ja SHA-256-tarkistussumma säilyvät tietokannassa. Paikallinen toimitus korjaa selaintarkistuksessa havaitun Open Libraryn latausongelman. Muuttumattomille kuvatiedostoille on pitkä välimuistiaika; listakuvat latautuvat laiskasti ja heron kansi ensisijaisesti. Kuvan puuttuessa säilyy saavutettava nimikortti.

## Sivuston lukutapa

`pnpm dev` ja `pnpm build` suorittavat ensin `pnpm catalogue:v2:export`-komennon. Se avaa pysyvän paikallisen PostgreSQL-tietokannan, tarkistaa ja soveltaa migraatiot sekä tarkistetut erät ja muodostaa julkisen `catalogue-v2/public/site.json`-näkymän atomisesti. Sivusto käyttää tätä näkymää sekä palvelimella että selainkomponenteissa. Tietokannan raakaväitteitä tai suojattuja piirteitä ei toimiteta sellaisenaan selaimelle.

Julkaistu koonti on tietokannasta muodostettu tilannekuva; tietokannan tai lähde-erien myöhemmät muutokset vaativat uuden viennin ja koonnin. Tämä ei ole verkossa kuunteleva PostgreSQL-palvelin eikä uusi pilvijulkaisu.

Vanhojen osoitteiden ohjaukset muodostetaan erilliseen reititysnäkymään. Kun vanhaa hahmoa ei ole uudessa aineistossa, osoite ohjataan nykyisen hakemiston nimihakuun; vanhaa profiilia ei herätetä takaisin. Aiemmat laajat IT-, The Stand- ja Institute-henkilökartat on korvattu uuden tietokannan osittaisilla esiintymävalikoimilla. Sivusto ei siksi enää väitä niitä täydemmiksi kuin uusi aineisto on.

## Tarkistus

Tietokanta- ja sivustotestit vertaavat julkaistavaa näkymää PostgreSQL:n todellisiin kyselytuloksiin, tarkistavat kuvien kohdistuksen ja paikallisten tiedostojen tarkistussummat sekä kulkevat sovelluksen riippuvuudet läpi estääkseen vanhan datahakemiston käytön. Tuotantokoonti tarkistetaan erikseen ja sivujen HTTP-tulokset tallennetaan [sivutarkistukseen](site-cutover-http.json).

Lopulliset tulokset: **104/104 testiä läpäisi**, kohdistettu lint-tarkistus oli puhdas ja tuotantokoonti (`pnpm build --webpack`) onnistui. HTTP-tarkistuksessa kaikki **573 tavallista sivua ja 393 sisäistä tietuelinkkiä** palauttivat onnistuneen vastauksen; kaikilla sivuilla oli uuden tietolähteen merkintä. Koontiin kuuluu lisäksi kaksi Nextin sisäistä virhesivua. Kaikki 203 kuvatiedostoa ovat luettavia ja vähintään 50 × 50 pikseliä, yhteensä 11 444 378 tavua. [Kuvatiedostojen tarkistus](media-files-check.json).

Selaimessa vahvistettiin uuden Roger Breakstone -tietueen tuntomerkki ja teosyhteys, Seven Oaks Farmin kuvaus ja Cujo-linkki sekä paikallisesti latautuvat Cujo-kansi ja Life of Chuck -juliste. [Kuvakaappaus Cujo-sivusta](../../artifacts/catalogue-v2-active.jpg). Vanhan aineiston tarkistus palautti nolla muutosta; arkistot säilyvät.
