# Seitsemän esiintymislinkin lähdetarkistus

Tarkistettu 14.11.2026. Seitsemän esiintymislinkin omasta lähdenäytöstä puuttui viite, vaikka hahmojen muissa tiedoissa oli lähteitä. Kaikki seitsemän koskivat *It*-romaania (1986).

Stephen Kingin [virallisen teossivun](https://stephenking.com/works/novel/it.html) **Characters**-luettelosta löytyi suora nimikohtainen vahvistus jokaiselle:

| Hakemiston hahmo | Lähteen hakusana |
| --- | --- |
| Bill Denbrough | Denbrough, William (Stuttering Bill) |
| Beverly Marsh | Marsh, Beverly |
| Ben Hanscom | Hanscom, Benjamin |
| Richie Tozier | Tozier, Richard (Trashmouth) |
| Eddie Kaspbrak | Kaspbrak, Eddie |
| Stanley Uris | Uris, Stanley |
| Mike Hanlon | Hanlon, Michael |

Jokaiseen esiintymislinkkiin tallennettiin suora lähdeviite ja sen tarkka luettelokohta. Hahmon väitetietoihin lisättiin teostunnisteeseen sidottu `appearsIn`-väite, tarkistuspäivä ja rajaus `literary-appearance-only`. Väitteiden tunnisteet, lähderekisteri ja tarkistusjono muodostettiin uudelleen tavallisella siivoustyökalulla.

Tarkistustaso on **virallisen hakuteoksen tukema** (`secondary-verified`). Romaanin nimettyä painosta, lukua tai sivua ei tarkastettu, joten tasoa ei nostettu `primary-verified`-tasolle. Löydös ei vahvista elokuvaesiintymisiä, tuntomerkkejä, juonellista merkitystä, muita teoksia tai koko hahmoprofiilia. Vanhat numeeriset luottamusarvot säilyivät ennallaan.

Hahmosivun **Follow the name** -osiossa on nyt avattava **Check appearance sources** -kohta. Siellä näkyvät tarkistuksen taso, täsmällinen luettelokohta, lähdelinkki, päiväys ja rajaus. Osio on oletuksena suljettu myös mahdollisia myöhempiä juonipaljastuksia varten.

## Tulos ja säilyvyys

- Kaikki seitsemän esiintymistä sai virallisen viitelähteen; avoimia tämän erän yhteyksiä jäi nolla.
- Lähteettömien esiintymislinkkien tehtävät vähenivät seitsemästä nollaan ja koko tarkistusjono 632:sta 625:een.
- Kaikki 166 esiintymislinkkiä säilyivät samoilla tunnisteilla. Muita yhteyksiä tai aiempia väitteitä ei muutettu. Myös 128 muuta esiintymisehdotusta säilyivät ehdotuksina.
- Lähderekisterissä on edelleen 876 dokumenttia/revisiota: käytetty virallinen teossivu oli jo rekisteröity.
- Ennen muutoksia tallennettiin tarkistussummallinen palautuskopio hakemistoon `archives/appearance-review-2026-11-14/`. Ensimmäisen siivouserän alkuperäiskopio säilyi koskemattomana.
- Kaikki 70 testiä läpäisivät tarkistuksen. Uudet testit varmistavat lähdenäytön kohdistuksen, vanhojen väitteiden ja muiden linkkien säilymisen sekä sen, että jonosta poistuu vain nämä seitsemän ratkaistua tehtävää. Siivouksen tarkistusajo ei enää muuta aineistoa.
- Tuotantokäännös ja sen TypeScript-tarkistus onnistuivat (589 sivua). Paikallinen esikatselu käynnistettiin uudelleen uudella versiolla.
- Selainkokeessa Bill Denbroughin lähde avautui tummassa teemassa ja Beverly Marshin lähde vaaleassa teemassa. Avattava osio toimi Enter-näppäimellä; 320 pikselin näkymässä ei ollut vaakavieritystä. Tarkka luettelokohta, rajaus, tarkistuspäivä ja virallinen lähdeosoite näkyivät oikein. Näyttökuva: `docs/appearance-review-2026-11-14.png`.

Koneellisesti luettava päätösloki: `docs/appearance-review-2026-11-14.json`.
