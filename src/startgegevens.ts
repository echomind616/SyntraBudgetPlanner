// Moniva — fictieve demogegevens
// De datums zijn relatief: "deze maand" en "vorige maand", zodat de demo altijd actueel is.
// Een transactie die later deze maand valt dan vandaag, wordt (nog) niet aangemaakt.
import type { Gegevens, Spaarbijdrage, Transactie } from "./types.ts";
import { datumInMaand, huidigeMaand, vandaag, verschuifMaand } from "./formatteer.ts";

/** Een datum: hoeveel maanden terug, en welke dag. */
function datum(maandenTerug: number, dag: number): string {
  return datumInMaand(verschuifMaand(huidigeMaand(), -maandenTerug), dag);
}

/** Een transactie korter schrijven; het bedrag in euro wordt omgezet naar cent. */
function transactie(id: number, maandenTerug: number, dag: number, omschrijving: string, euro: number, categorieId: number, rekeningId: number, vasteLastId?: number): Transactie {
  const nieuw: Transactie = { id, datum: datum(maandenTerug, dag), omschrijving, bedragInCent: Math.round(euro * 100), categorieId, rekeningId };
  if (vasteLastId !== undefined) {
    nieuw.vasteLastId = vasteLastId;
  }
  return nieuw;
}

function bijdrage(id: number, maandenTerug: number, dag: number, spaardoelId: number, euro: number): Spaarbijdrage {
  return { id, spaardoelId, rekeningId: 1, datum: datum(maandenTerug, dag), bedragInCent: Math.round(euro * 100) };
}

export function maakStartgegevens(): Gegevens {
  const transacties: Transactie[] = [
    // ---------- Vorige maand ----------
    transactie(1, 1, 1, "Loon", 1890, 1, 1),
    transactie(2, 1, 1, "Huur studio", 690, 3, 1, 1),
    transactie(3, 1, 2, "Treinabonnement", 39.5, 5, 1),
    transactie(4, 1, 3, "Supermarkt", 62.4, 4, 1),
    transactie(5, 1, 5, "Internet en tv", 49.5, 3, 1, 2),
    transactie(6, 1, 8, "Fitness", 29.99, 6, 1, 5),
    transactie(7, 1, 9, "Cinema", 24, 6, 2),
    transactie(8, 1, 10, "Bakker en markt", 48.15, 4, 1),
    transactie(9, 1, 12, "Streamingdienst", 13.99, 7, 1, 4),
    transactie(10, 1, 17, "Supermarkt", 71.3, 4, 1),
    transactie(11, 1, 18, "Freelance webdesign", 250, 2, 1),
    transactie(12, 1, 20, "Gsm-abonnement", 20, 7, 1, 3),
    transactie(13, 1, 22, "Etentje met vrienden", 38.5, 6, 1),
    transactie(14, 1, 24, "Supermarkt", 55.9, 4, 1),
    // ---------- Deze maand ----------
    transactie(15, 0, 1, "Loon", 1890, 1, 1),
    transactie(16, 0, 1, "Huur studio", 690, 3, 1, 1),
    transactie(17, 0, 2, "Treinabonnement", 39.5, 5, 1),
    transactie(18, 0, 3, "Supermarkt", 58.2, 4, 1),
    transactie(19, 0, 5, "Internet en tv", 49.5, 3, 1, 2),
    transactie(20, 0, 8, "Fitness", 29.99, 6, 1, 5),
    transactie(21, 0, 10, "Supermarkt", 66.75, 4, 1),
    transactie(22, 0, 12, "Streamingdienst", 13.99, 7, 1, 4),
    transactie(23, 0, 14, "Verjaardagscadeau", 25, 8, 2),
    transactie(24, 0, 17, "Bakker en markt", 49.9, 4, 1),
    transactie(25, 0, 22, "Etentje met vrienden", 32.5, 6, 1),
    transactie(26, 0, 24, "Supermarkt", 61.35, 4, 1),
  ];

  const spaarbijdragen: Spaarbijdrage[] = [
    bijdrage(1, 2, 2, 1, 500),
    bijdrage(2, 1, 2, 1, 100),
    bijdrage(3, 1, 2, 2, 75),
    bijdrage(4, 0, 2, 1, 100),
  ];

  const maand = huidigeMaand();
  const vorigeMaand = verschuifMaand(maand, -1);

  return {
    rekeningen: [
      { id: 1, naam: "Zichtrekening", type: "betaalrekening", beginsaldoInCent: 65000 },
      { id: 2, naam: "Portemonnee", type: "cash", beginsaldoInCent: 6000 },
    ],
    categorieen: [
      { id: 1, naam: "Loon", soort: "inkomen", kleur: "#9887ef" },
      { id: 2, naam: "Bijverdienste", soort: "inkomen", kleur: "#eb6263" },
      { id: 3, naam: "Wonen", soort: "uitgave", kleur: "#338ced" },
      { id: 4, naam: "Boodschappen", soort: "uitgave", kleur: "#e76624" },
      { id: 5, naam: "Vervoer", soort: "uitgave", kleur: "#00a888" },
      { id: 6, naam: "Ontspanning", soort: "uitgave", kleur: "#d28e05" },
      { id: 7, naam: "Abonnementen", soort: "uitgave", kleur: "#e24d8b" },
      { id: 8, naam: "Overig", soort: "uitgave", kleur: "#0aac23" },
    ],
    // Alleen transacties tot en met vandaag
    transacties: transacties.filter((t) => t.datum <= vandaag()),
    budgetten: [
      { id: 1, categorieId: 4, maand: vorigeMaand, limietInCent: 25000 },
      { id: 2, categorieId: 5, maand: vorigeMaand, limietInCent: 6000 },
      { id: 3, categorieId: 6, maand: vorigeMaand, limietInCent: 8000 },
      { id: 4, categorieId: 7, maand: vorigeMaand, limietInCent: 4000 },
      { id: 5, categorieId: 4, maand, limietInCent: 25000 },
      { id: 6, categorieId: 5, maand, limietInCent: 6000 },
      { id: 7, categorieId: 6, maand, limietInCent: 8000 },
      { id: 8, categorieId: 7, maand, limietInCent: 4000 },
    ],
    spaardoelen: [
      { id: 1, naam: "Noodfonds", doelInCent: 300000, perMaandInCent: 10000, streefdatum: "2027-12-31" },
      { id: 2, naam: "Citytrip Lissabon", doelInCent: 90000, perMaandInCent: 7500, streefdatum: "2027-06-30" },
    ],
    spaarbijdragen: spaarbijdragen.filter((b) => b.datum <= vandaag()),
    vasteLasten: [
      { id: 1, naam: "Huur studio", bedragInCent: 69000, dag: 1, categorieId: 3, rekeningId: 1, actief: true },
      { id: 2, naam: "Internet en tv", bedragInCent: 4950, dag: 5, categorieId: 3, rekeningId: 1, actief: true },
      { id: 3, naam: "Gsm-abonnement", bedragInCent: 2000, dag: 20, categorieId: 7, rekeningId: 1, actief: true },
      { id: 4, naam: "Streamingdienst", bedragInCent: 1399, dag: 12, categorieId: 7, rekeningId: 1, actief: true },
      { id: 5, naam: "Fitness", bedragInCent: 2999, dag: 8, categorieId: 6, rekeningId: 1, actief: true },
    ],
  };
}
