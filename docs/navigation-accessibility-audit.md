# Navigaation saavutettavuusarvio

Arvioitu kohde: sivuston yhteinen navigaatiopalkki, Browse-ikkuna, yleishaku, teemakytkin, ohituslinkki sekä Multiverse-osion erillinen yläpalkki. Vertailukohtana on [WCAG 2.2, tasot A ja AA](https://www.w3.org/TR/WCAG22/) ja [WAI-ARIA:n modaalisen ikkunan toimintamalli](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## Löydökset ja korjaukset

| Havainto | Tehty korjaus | Liittyvä arviointikohta |
| --- | --- | --- |
| Kuvakkeet ja pienet tekstit olivat suoraan vaihtuvan hero-kuvan päällä. Riittävää kontrastia ei voinut taata kaikille kuville ja rajauksille. | Palkki säilyy läpinäkyvänä. Interaktiiviset kohteet saavat paikallisen 94-prosenttisesti peittävän pinnan ja yhtenäiset tekstivärit. | 1.4.3, 1.4.11 |
| Yhteisestä palkista puuttui nimetty navigaatiomaamerkki. | Palkin sisällä on `nav`, jonka nimi on Primary. Browse-ikkunan navigaatiolla on oma nimi. | 1.3.1 |
| Browse-valikko ei kertonut nykyistä sivua tai osiota. | Tarkka sivu merkitään `aria-current="page"`; tietuesivun lähin osio merkitään `location`. Reunamerkki erottaa valinnan myös ilman värien tunnistamista. | 1.3.1, 4.1.2; orientaation parannus |
| Teemakytkimellä oli sekä painettu tila että vaihtuva toimintanimi, mikä teki tilan tulkinnasta tarpeettoman hankalaa. | Pysyvä nimi Light theme ja `aria-pressed` kertovat, onko vaalea teema päällä. Toiminnan kuvaus on lisäksi tooltipissä. | 4.1.2; käytettävyyden parannus |
| Modaalin taustaa pystyi vierittämään, ja selaimen oma Tab-kierto saattoi käydä selaimen käyttöliittymässä ennen palaamista ikkunaan. | Taustan vieritys lukitaan avaamisen ajaksi. Tab ja Shift+Tab kiertävät ikkunan ensimmäisen ja viimeisen kohteen välillä. Natiivi dialog huolehtii taustan passivoinnista, Escistä ja avauspainikkeeseen palaamisesta. | 2.1.1, 2.1.2, 2.4.3; toiminnan parannus |
| Täytetty hakukenttä kulutti ensimmäisen Esc-painalluksen tekstin tyhjentämiseen, jolloin ikkuna jäi auki. | Dialogin näppäinkäsittely sulkee haun ensimmäisellä Esc-painalluksella ja estää hakukentän ristiriitaisen oletustoiminnon. | 2.1.1; modaalisen toimintamallin korjaus |
| Mobiilissa Browse-teksti oli vain 10–11 px ja atlaslinkit pienet. | Tekstiä suurennettiin. Kaikilla palkin kohteilla on vähintään 44 × 44 CSS-pikselin painettava alue. Pienimmillä näytöillä keskitetty nimi ja toimintopainikkeet jakautuvat kahteen riviin. | 1.4.10, 2.5.8; luettavuuden parannus |
| Hakukentän yhteys tuloslaskuriin ja tuloslistaan jäi epäsuoraksi. | Hakumaamerkki, näkyvä nimilappu, kuvailusuhde, tuloslistan tunniste ja atominen statusilmoitus. Hakukuvake poistettiin saavutettavuuspuusta koristeena. | 1.3.1, 4.1.2, 4.1.3 |
| Multiverse-osion sisältökohteella ei ollut eksplisiittistä ohjelmallista kohdistettavuutta. | Pääsisältö voi vastaanottaa ohituslinkin kohdistuksen ilman uutta Tab-pysähdystä. | 2.4.1 |

Kohdistusmerkki on kaksivärinen. Pakotettujen värien tilassa se käyttää järjestelmän Highlight-väriä. Alkuperäisen navigaatiopalkin sijainti, keskitetty sanamerkki ja herojen häivytys säilyvät.

## Kontrastin laskenta

Palkin paikalliset pinnat laskettiin myös kuvan pahimman mahdollisen värin päällä. Tummassa teemassa vaalea teksti #EDF3F5 ja pinta rgba(13,23,32,.94) valkoisen kuvan päällä tuottavat vähintään **13,88:1**. Vaaleassa teemassa teksti #30261E ja pinta rgba(255,250,240,.94) mustan kuvan päällä tuottavat vähintään **12,43:1**. Nämä ylittävät tavallisen tekstin 4,5:1 ja olennaisten kuvakkeiden 3:1 vaatimukset. Laskenta koskee määriteltyjä palkin värejä ja pinnan päälle piirrettäviä kuvakkeita, ei sivuston kaikkea sisältöä.

## Rajaus

Arvio yhdistää lähdekoodin tarkistuksen, selaimen saavutettavuuspuun, väri- ja kokomittaukset sekä näppäimistöllä tehdyt käyttökokeet. Se ei ole koko sivuston saavutettavuustodistus. VoiceOver- ja NVDA-käyttäjätestausta tai kaikkien selain–apuväline-yhdistelmien testausta ei ole tehty. Pakotettujen värien tuki tarkistettiin toteutuksesta; käyttöjärjestelmän tilaa ei muutettu.

## Tarkistustulokset

- Tuotantokäännös: 589 sivua, ei käännös- tai tyyppivirheitä.
- Valitut regressiotarkistukset: 25/25 läpäisty (haku, kirjaston tila, atlas ja julkaisuasetukset).
- 24 responsiivista yhdistelmää: etusivu, teoslista ja maailman tietuesivu; tumma/vaalea teema; leveydet 320, 390, 650 ja 1280 CSS-pikseliä. Kaikki palkin kohteet olivat kokonaan näkymän sisällä ja vähintään 44 × 44 CSS-pikseliä. Sivuttaisvieritystä ei havaittu.
- Modaalin Tab-kierto: 20 painallusta eteenpäin ja 20 taaksepäin; kohdistus pysyi ikkunassa.
- Esc sulkee Browse-ikkunan ja täytetyn haun. Kohdistus palaa avauspainikkeeseen ja taustan vieritys vapautuu.
- Hakusana Misery tuottaa linkit tietueisiin, ja ensimmäiseen tulokseen voi siirtyä Enterillä. Tuntematon hakusana tuottaa 0 results -tilailmoituksen.
- Ohituslinkki siirtää kohdistuksen pääsisällön kohteeseen.

Tarkistus kattoi 320 CSS-pikselin reflow-näkymän. Selaimen varsinaista zoomausta ja pelkkää tekstinkoon suurentamista ei voitu todentaa käytettävissä olevalla selainohjauksella; niitä ei merkitä läpäistyiksi. Lopulliset mittaukset ovat tiedostossa `navigation-accessibility-verification.json` ja kuvakaappaukset tämän raportin vieressä.
