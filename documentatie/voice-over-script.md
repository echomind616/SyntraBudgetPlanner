# Voice-over: het script van de twee video's

De twee video's vertellen **hetzelfde verhaal in dezelfde zes stappen**: één gebruiker die Moniva gebruikt. Video 1 toont wat hij in de app doet, video 2 wat de database op dat moment doet.

| Stap | In de app (video 1) | In de database (video 2) |
|---|---|---|
| 1 | Het overzicht bekijken | `SELECT` met `GROUP BY` en `SUM` |
| 2 | Een uitgave toevoegen | `INSERT` met twee vreemde sleutels |
| 3 | De budgetwaarschuwing | `JOIN` over drie tabellen en `SUM` |
| 4 | Vaste lasten betalen en uitzetten | `INSERT` met `vastelastnr`, daarna `UPDATE … SET actief = NOT actief` |
| 5 | Een fout maken | `UNIQUE` en `CHECK` weigeren de rij |
| 6 | Een categorie verwijderen | `DELETE`: geweigerd door een vreemde sleutel, of `ON DELETE CASCADE` |

Video 1 heeft daarna nog een stukje **Extra** (zoeken, filteren en het dashboard aanpassen): dat hoort niet bij het verhaal en heeft geen tegenhanger in de database.

- Dit document is gemaakt uit `tutorial/stem.json`. Wie een tekst wil wijzigen, doet dat daar.
- Elke regel is één geluidsfragment: `tutorial/audio/<video>/<nummer>.mp3`. De speler (`tutorial/speler.js`) start het fragment samen met de stap op het scherm en wacht tot het uitgesproken is.
- De stem is gemaakt met ElevenLabs (stem *Lily*, model *Flash v2.5*, Nederlands) via `tutorial/maak-stem.mjs`. Dat script slaat fragmenten over die al bestaan. De API-sleutel staat nergens in het project: ze wordt meegegeven als omgevingsvariabele `ELEVENLABS_API_KEY`.
- De ondertitel op het scherm is korter dan de gesproken tekst. Bedragen en percentages zijn in de gesproken tekst voluit geschreven, omdat de stem ze zo juist uitspreekt.

---

## Video 1 — in de app (`tutorial/index.html`)

### Stap 1 · Het overzicht bekijken

| # | Stem | Ondertitel |
|---|---|---|
| 1.1 | Welkom bij Moniva. Dit is je overzicht: alles wat je over je geld moet weten, op één scherm. | Dit is je **overzicht**: alles wat je moet weten, op één scherm. |
| 1.2 | Het grote getal is het belangrijkste. Zoveel kan je deze maand nog veilig uitgeven. | Het belangrijkste getal: wat je deze maand nog **veilig kan besteden**. |
| 1.3 | Hoe komt Moniva daaraan? Het begint met het saldo van al je rekeningen samen. | Het begint met het **saldo** van al je rekeningen samen. |
| 1.4 | Daar gaan de vaste lasten af die deze maand nog moeten komen, zoals je huur of een abonnement. | Daar gaan de **vaste lasten** af die deze maand nog moeten komen. |
| 1.5 | En ook het bedrag dat je deze maand nog opzij wilt zetten voor je spaardoelen. | En wat je deze maand nog wilt **sparen** voor je doelen. |
| 1.6 | Wat overblijft, is van jou. Dat kan je uitgeven zonder in de problemen te komen. | Wat overblijft, kan je uitgeven **zonder in de problemen te komen**. |
| 1.7 | Rechts zie je de maand in drie cijfers: wat er binnenkwam, wat eruit ging, en wat je al gespaard hebt. | Ernaast: je **inkomsten**, je **uitgaven** en wat je al spaarde. |
| 1.8 | De grafiek toont je saldo van dag tot dag. Beweeg erover, en je ziet de datum en het bedrag. | Het **saldoverloop** toont je saldo per dag. Ga erover voor de datum en het bedrag. |
| 1.9 | De ring toont waar je geld naartoe ging. Wonen is hier duidelijk de grootste hap. | De ring toont waar je geld naartoe ging, **per categorie**. |
| 1.10 | En onderaan staat wat je aandacht vraagt: budgetten die bijna op zijn, en rekeningen die je nog moet betalen. | Onderaan staat wat **aandacht vraagt**: budgetten die bijna op zijn en wat je nog moet betalen. |

### Stap 2 · Een uitgave toevoegen

| # | Stem | Ondertitel |
|---|---|---|
| 2.1 | Een uitgave noteren doe je bij Transacties. | Een uitgave noteren doe je bij **Transacties**. |
| 2.2 | Je vult in wat het was, hoeveel het kostte, bij welke categorie het hoort, en van welke rekening het ging. | Wat, hoeveel, welke **categorie** en welke **rekening**. |
| 2.3 | Zodra je bewaart, kijkt Moniva naar het budget van die categorie. | Bij het bewaren kijkt Moniva meteen naar het **budget** van die categorie. |

### Stap 3 · De budgetwaarschuwing

| # | Stem | Ondertitel |
|---|---|---|
| 3.1 | Is een budget voor tachtig procent op, of ga je erover, dan krijg je meteen een waarschuwing. Zo kan je op tijd bijsturen. | Businessregel 1: een waarschuwing vanaf **80%** van het budget. |
| 3.2 | Bij Budgetten leg je per categorie vast hoeveel je per maand wilt uitgeven. De balk toont hoe ver je zit. | Bij **Budgetten** zie je per categorie hoeveel er op is. |
| 3.3 | Wil je alleen zien waar het krap wordt? Zet dan deze schakelaar aan. | Met de schakelaar zie je **alleen wat aandacht vraagt**. |

### Stap 4 · Vaste lasten betalen en uitzetten

| # | Stem | Ondertitel |
|---|---|---|
| 4.1 | Vaste lasten zijn de kosten die elke maand terugkomen. | **Vaste lasten** komen elke maand terug. |
| 4.2 | Heb je er een betaald? Eén klik op Betalen, en Moniva boekt de uitgave voor jou. | Eén klik op **Betalen** boekt de uitgave en zet de status op betaald. |
| 4.3 | Stopt een abonnement? Zet het uit met de schakelaar. Het telt dan niet meer mee in je berekening. | Met de schakelaar zet je een vaste last **aan of uit**. |
| 4.4 | Terug op het overzicht is alles opnieuw berekend, met de uitgave en de betaling van daarnet. | Terug op het overzicht is het bedrag **opnieuw berekend**. |

### Stap 5 · Een fout maken

| # | Stem | Ondertitel |
|---|---|---|
| 5.1 | Iedereen maakt weleens een fout. Hier probeert de gebruiker een tweede budget te maken voor Boodschappen, in dezelfde maand. | De gebruiker maakt een **tweede budget** voor Boodschappen, in dezelfde maand. |
| 5.2 | Moniva bewaart niets, en zegt meteen wat er mis is. Zo komen er geen dubbele gegevens in je overzicht. | Moniva bewaart niets en zegt meteen **wat er mis is**. |

### Stap 6 · Een categorie verwijderen

| # | Stem | Ondertitel |
|---|---|---|
| 6.1 | In Beheer staan je categorieën en je rekeningen. | In **Beheer** staan je categorieën en rekeningen. |
| 6.2 | Probeer je een categorie te verwijderen die nog gebruikt wordt, dan houdt Moniva je tegen, en zegt het precies waar ze nog gebruikt wordt. | Een categorie die nog gebruikt wordt, kan je **niet verwijderen**. |
| 6.3 | Zo raken je cijfers nooit in de war. Dat was Moniva: laat elke euro tellen. | Zo raken je cijfers nooit in de war. **Laat elke euro tellen.** |

### Extra: zoeken en je dashboard aanpassen

| # | Stem | Ondertitel |
|---|---|---|
| 7.1 | Een transactie terugvinden gaat snel. Typ een woord, en de lijst past zich meteen aan. | Zoeken gebeurt **tijdens het typen**. |
| 7.2 | Je kan ook filteren: alleen inkomsten, één categorie, of één bepaalde maand. | En je filtert op **soort**, **categorie** of **maand**. |
| 7.3 | Niet iedereen wil hetzelfde zien. Met Dashboard aanpassen kies je zelf welke blokken er staan. | Met **Dashboard aanpassen** kies je zelf welke blokken je ziet. |
| 7.4 | Moniva onthoudt je keuze, ook als je de pagina later opnieuw opent. | Je keuze wordt **onthouden**, ook na het herladen. |
| 7.5 | Dat was Moniva. Wil je zien wat er intussen in de database gebeurt? Bekijk dan de tweede video. | Dat was Moniva. Bekijk ook **wat er in de database gebeurt**. |

---

## Video 2 — in de database (`tutorial/database.html`)

### Stap 1 · Het overzicht bekijken

| # | Stem | Ondertitel |
|---|---|---|
| 1.1 | Wat gebeurt er in de database als iemand de app gebruikt? We volgen dezelfde gebruiker, stap voor stap. Hij opent eerst zijn overzicht. | We volgen dezelfde gebruiker, **stap voor stap**. Hij opent zijn overzicht. |
| 1.2 | Daar staan de inkomsten en de uitgaven van de maand. Die getallen staan nergens opgeslagen: de database rekent ze telkens opnieuw uit. | De inkomsten en uitgaven staan **nergens opgeslagen**: de database rekent ze telkens uit. |
| 1.3 | Group by verdeelt de transacties in twee groepen, inkomen en uitgave. Sum telt elke groep op. | **GROUP BY** maakt twee groepen, **SUM** telt elke groep op. |

### Stap 2 · Een uitgave toevoegen

| # | Stem | Ondertitel |
|---|---|---|
| 2.1 | Nu noteert de gebruiker een uitgave van veertig euro bij Boodschappen. | De gebruiker noteert een uitgave van **€40** bij Boodschappen. |
| 2.2 | Voor de database is dat één opdracht: een insert, die een nieuwe rij toevoegt aan de tabel Transactie. | In de database is dat één **INSERT** in de tabel TRANSACTIE. |
| 2.3 | Kijk naar de vier en de één. Dat zijn vreemde sleutels: de vier verwijst naar de categorie Boodschappen, de één naar de Zichtrekening. | De **4** en de **1** zijn vreemde sleutels: ze wijzen naar CATEGORIE en REKENING. |
| 2.4 | De naam Boodschappen staat dus maar op één plaats in de database. Verandert die naam, dan klopt hij meteen overal. | De naam staat maar **één keer** in de database. Daarom staat hier alleen het nummer. |

### Stap 3 · De budgetwaarschuwing

| # | Stem | Ondertitel |
|---|---|---|
| 3.1 | Nu komt de eerste businessregel. De app wil weten of het budget van Boodschappen in gevaar komt. | Businessregel 1: de app kijkt meteen of het **budget** in gevaar komt. |
| 3.2 | Daarvoor heeft ze drie tabellen nodig: het budget, de categorie, en de transacties van die categorie. | Daarvoor zijn **drie tabellen** nodig: het budget, de categorie en haar transacties. |
| 3.3 | Join legt die tabellen naast elkaar. Sum telt de vijf uitgaven van november op: tweehonderdzesenzeventig euro twintig. | **JOIN** legt de tabellen naast elkaar, **SUM** telt de vijf uitgaven op: €276,20. |
| 3.4 | Dat is meer dan de limiet van tweehonderdvijftig euro. De app toont dus een waarschuwing. | Dat is **110%** van €250. De app toont de waarschuwing. |

### Stap 4 · Vaste lasten betalen en uitzetten

| # | Stem | Ondertitel |
|---|---|---|
| 4.1 | De gebruiker betaalt zijn gsm-abonnement, een vaste last. | De gebruiker klikt op **Betalen** bij zijn gsm-abonnement. |
| 4.2 | Dat wordt een gewone transactie, met één extra gegeven: het nummer van de vaste last. | De betaling is een gewone transactie, met het **nummer van de vaste last** erbij. |
| 4.3 | De lijn is hier gestippeld. Dat betekent dat dit veld leeg mag blijven, want een gewone uitgave hoort bij geen enkele vaste last. | De stippellijn betekent: dit veld **mag leeg** zijn. |
| 4.4 | Welke vaste lasten staan nu nog open? De database zoekt wie deze maand nog geen betaling heeft. Het antwoord: geen enkele. | Welke vaste lasten staan nog open? Alleen wie **geen** betaling heeft deze maand. |
| 4.5 | De gebruiker zet zijn fitnessabonnement uit met de schakelaar. | De gebruiker zet zijn fitnessabonnement **uit** met de schakelaar. |
| 4.6 | Er komt geen rij bij, en er gaat er geen weg. Eén waarde verandert: actief gaat van waar naar onwaar. Dat is een update. | Er komt geen rij bij en er gaat er geen weg: één waarde **verandert**. |
| 4.7 | Not keert de waarde om, dus dezelfde opdracht zet de vaste last later weer aan. | **NOT** keert de waarde om. Dezelfde regel zet de vaste last later weer aan. |
| 4.8 | Let op de where. Zonder where zou deze opdracht alle vaste lasten tegelijk omzetten. | **WHERE** is onmisbaar: zonder WHERE zou de regel álle vaste lasten omzetten. |

### Stap 5 · Een fout maken

| # | Stem | Ondertitel |
|---|---|---|
| 5.1 | Iedereen maakt weleens een fout. De gebruiker probeert een tweede budget te maken voor Boodschappen, in dezelfde maand. | Een **tweede budget** voor Boodschappen, in dezelfde maand. |
| 5.2 | Dat mag niet. Unique laat maar één budget toe per categorie per maand. | Dat mag niet: **UNIQUE (categorienr, maand)**. |
| 5.3 | Wat als er iets fout loopt, en er toch een negatief bedrag bij de database aankomt? | Wat als er toch een **negatief bedrag** bij de database aankomt? |
| 5.4 | De tabel weigert de rij. In het schema staat een check: een bedrag moet groter zijn dan nul. Er wordt niets bewaard. | De tabel weigert de rij: **CHECK (bedrag > 0)**. Er wordt niets bewaard. |
| 5.5 | De app controleert dit zelf ook. Maar de database is de laatste verdediging: wat hier geweigerd wordt, komt er nooit in. | De app controleert dit ook, maar de database is de **laatste verdediging**. |

### Stap 6 · Een categorie verwijderen

| # | Stem | Ondertitel |
|---|---|---|
| 6.1 | Tot slot: verwijderen. De gebruiker wil de categorie Boodschappen weg. | De gebruiker wil de categorie **Boodschappen** verwijderen. |
| 6.2 | De database weigert, want er verwijzen nog budgetten en transacties naar. Anders bleven die achter zonder categorie. | Geweigerd: er **verwijzen** nog rijen naar deze categorie. |
| 6.3 | Bij een spaardoel hebben we anders gekozen. Verdwijnt het doel, dan verdwijnen zijn bijdragen mee. Dat heet on delete cascade. | **ON DELETE CASCADE**: de bijdragen gaan mee weg met het spaardoel. |
| 6.4 | Dezelfde soort relatie, twee keuzes: weigeren of meenemen. Welke het wordt, leg je vast in het schema. | Dezelfde relatie, twee keuzes: **weigeren** of **meenemen**. |
| 6.5 | Zeven tabellen, acht relaties, en regels die bewaken wat erin mag. Zo werkt de database van Moniva. | Zeven tabellen, acht relaties, en regels die bewaken wat erin mag. |
