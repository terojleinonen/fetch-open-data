# Hakemiston ensimmäinen siivouserä

Tehty 13.11.2026 paikalliseen sivustoon. Tämä erä yhtenäistää aineiston rakenteen ja tekee epävarmuudet näkyviksi. Uusia sisältöväitteitä ei vahvistettu eikä PostgreSQL-siirtoa tehty.

## Tehdyt muutokset

- Kolme ennestään tunnistettua teosduplikaattia yhdistettiin: *Cycle of the Werewolf*, *Elevation* ja *Gwendy’s Button Box*. Aktiivisia teostietueita on 291. Vanhojen tunnisteiden ohjaukset säilyvät.
- Kolme painostietojen viittausta korjattiin käyttämään aktiivista teostunnistetta.
- 25 tallennettua vuosilukua yhdenmukaistettiin olemassa olevan julkaisutarkistuksen tai aiemman ohjelmakorjauksen kanssa. Sivustolla aiemmin näytetyt vuodet säilyivät. Vanha arvo säilyy `legacyYear`-kentässä; viisi aiempaa ohjelmakorjausta odottaa edelleen lähdetarkistusta.
- Kaikki 138 hahmoa, 166 esiintymislinkkiä, 25 paikkaa ja 96 sovitusta säilytettiin.
- 61 ratkaisemattoman antagonistiehdokkaan `false`-arvo muutettiin avoimeksi (`null`). Epävarmuus ei enää tarkoita kielteistä päätöstä. Teoskohtaisia rooliehdotuksia ei vahvistettu automaattisesti.
- Kahdeksalle TV-jaksolle lisättiin oma formaatti ja toimiva hakemistosuodatin. Jakson liittäminen sarjatietueeseen odottaa tarkistusta.
- Paikkojen karttapositiot nimettiin kaaviokoordinaateiksi. Hahmojen tuntomerkit ja paikkojen sanalliset kuvaukset siirrettiin sivukoodista aineistotiedostoihin.
- Lähteet saivat yhteiset viitetunnisteet. Rekisterissä on 876 lähdedokumenttia tai revisiota; rekisteröinti ei itsessään vahvista väitettä. Alkuperäiset lisenssi-, viittaus-, epävarmuus- ja spoileritiedot säilyvät.
- Julkaisun ja sisällön tarkistuksen tilat erotettiin toisistaan. Näkyvissä oleva tietue voi edelleen odottaa faktantarkistusta.

## Jäljelle jäävä sisältötarkistus

Generoitu tarkistusjono sisältää 632 tehtävää. Sama tietue voi esiintyä useammassa tehtävässä; määrä ei tarkoita 632 todettua virhettä.

| Tarkistettava asia | Tehtäviä |
| --- | ---: |
| Julkaisuvuosi | 185 |
| Hahmon esiintymisehdotus | 128 |
| Teoskohtainen rooliehdotus | 128 |
| Hahmon tyyppi | 115 |
| Antagonistiluokitus | 61 |
| Jakson sarjayhteys | 8 |
| Esiintymislinkin puuttuva lähde | 7 |

Seuraavan sisältöerän etusijalla ovat seitsemän lähteetöntä esiintymislinkkiä, kahdeksan jakson sarjayhteydet ja ristiriitaiset julkaisuvuodet. Tarkistusjonon tehtävä ratkaistaan aineiston ja lähdenäytön kautta, ei poistamalla pelkkää jonoriviä.

## Varmistus ja palautettavuus

Alkuperäinen aineisto ja sitä tulkinneet keskeiset tiedostot on säilytetty 36 tiedoston, tarkistussummilla varmennetussa palautuskopiossa `archives/data-cleanup-baseline-v1/`. Muutosloki on `docs/catalogue-cleanup-result.json`.

- Kaikki 67 testiä läpäisivät tarkistuksen. Mukana ovat alkuperäisen ja uuden teoslistan nimien, tunnisteiden ja näkyvien vuosien vertailu sekä lähde- ja esiintymisviittausten tarkistukset.
- TypeScript-tarkistus ja tuotantokäännös onnistuivat; tuotantokäännös loi 589 sivua.
- Uusi siivousajo ei muuta valmista aineistoa. Rikkoutuvat viittaukset ja ristiriitaiset sivuosoitteet estävät muutosten tallentamisen.
- Selainkokeessa Elevation löytyi yhtenä hakutuloksena, samalla sivulla oli kaksi painostietuetta ja vanha osoite toimi. Ulkoinen kansikuva ei latautunut tässä kokeessa; sivu näytti asianmukaisen tekstivastineen. Kansikuvien saatavuutta ei tällä erällä korjattu.
- TV-jaksojen suodatus näytti kahdeksan tulosta molemmissa teemoissa. Gramma-jakson tietosivu aukesi ja näytti formaatin oikein.
- Bangor- ja Roland Deschain -sivut tarkistettiin 320 pikselin leveydellä: ei vaakavieritystä, tekstikuvaukset ja lähteet säilyivät. Hahmosivulla ei ollut muotokuvia.

Ylläpidon tietosopimus ja siivouskomennot on kuvattu tiedostossa `data/README.md`. Sivuston esikatselu on osoitteessa <http://127.0.0.1:3000>.
