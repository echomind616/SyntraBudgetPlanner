// Moniva — alle berekeningen op één plaats
// Elke pagina gebruikt deze functies, zodat overal dezelfde cijfers staan.
// Businessregel 1: budgetStatus()      Businessregel 2: veiligTeBesteden()
import type { Budget, BudgetStatus, Categorie, Transactie, VasteLast } from "./types.ts";
import { gegevens } from "./opslag.ts";
import { formatteerBedrag, vandaag, verschuifDag } from "./formatteer.ts";

/* ---------- Opzoeken ---------- */

export function zoekCategorie(id: number): Categorie | undefined {
  return gegevens.categorieen.find((categorie) => categorie.id === id);
}

export function categorieNaam(id: number): string {
  return zoekCategorie(id)?.naam ?? "Onbekend";
}

export function rekeningNaam(id: number): string {
  return gegevens.rekeningen.find((rekening) => rekening.id === id)?.naam ?? "Onbekend";
}

/** Een transactie is een inkomen als haar categorie een inkomstencategorie is. */
export function isInkomen(transactie: Transactie): boolean {
  return zoekCategorie(transactie.categorieId)?.soort === "inkomen";
}

/* ---------- Saldo ---------- */

/** Saldo = beginsaldo + inkomsten - uitgaven - spaarbijdragen, tot en met een datum (standaard vandaag). */
export function rekeningSaldo(rekeningId: number, totEnMet = vandaag()): number {
  const rekening = gegevens.rekeningen.find((r) => r.id === rekeningId);
  if (!rekening) {
    return 0;
  }
  let saldo = rekening.beginsaldoInCent;
  for (const transactie of gegevens.transacties) {
    if (transactie.rekeningId === rekeningId && transactie.datum <= totEnMet) {
      saldo += isInkomen(transactie) ? transactie.bedragInCent : -transactie.bedragInCent;
    }
  }
  for (const bijdrage of gegevens.spaarbijdragen) {
    if (bijdrage.rekeningId === rekeningId && bijdrage.datum <= totEnMet) {
      saldo -= bijdrage.bedragInCent;
    }
  }
  return saldo;
}

/** Het saldo van alle rekeningen samen, tot en met een datum (standaard vandaag). */
export function totaalSaldo(totEnMet = vandaag()): number {
  return gegevens.rekeningen.reduce((totaal, rekening) => totaal + rekeningSaldo(rekening.id, totEnMet), 0);
}

export interface SaldoPunt {
  datum: string;
  saldoInCent: number;
}

/** Het saldo op het einde van elke dag, voor de laatste dagen tot en met vandaag (voor de grafiek). */
export function saldoVerloop(aantalDagen: number): SaldoPunt[] {
  const punten: SaldoPunt[] = [];
  for (let dagenTerug = aantalDagen - 1; dagenTerug >= 0; dagenTerug--) {
    const datum = verschuifDag(vandaag(), -dagenTerug);
    punten.push({ datum, saldoInCent: totaalSaldo(datum) });
  }
  return punten;
}

/* ---------- Maandcijfers ---------- */

/** Om te sorteren: de nieuwste datum eerst; op dezelfde dag de laatst toegevoegde eerst. */
export function nieuwsteEerst(a: Transactie, b: Transactie): number {
  if (a.datum === b.datum) {
    return b.id - a.id;
  }
  return a.datum < b.datum ? 1 : -1;
}

export function transactiesInMaand(maand: string): Transactie[] {
  return gegevens.transacties.filter((transactie) => transactie.datum.startsWith(maand));
}

export interface Maandtotalen {
  inkomsten: number;
  uitgaven: number;
  netto: number;
}

export function maandTotalen(maand: string): Maandtotalen {
  let inkomsten = 0;
  let uitgaven = 0;
  for (const transactie of transactiesInMaand(maand)) {
    if (isInkomen(transactie)) {
      inkomsten += transactie.bedragInCent;
    } else {
      uitgaven += transactie.bedragInCent;
    }
  }
  return { inkomsten, uitgaven, netto: inkomsten - uitgaven };
}

export function uitgegevenInCategorie(categorieId: number, maand: string): number {
  return transactiesInMaand(maand)
    .filter((transactie) => transactie.categorieId === categorieId)
    .reduce((totaal, transactie) => totaal + transactie.bedragInCent, 0);
}

export interface CategorieUitgave {
  categorie: Categorie;
  bedragInCent: number;
}

/** De uitgaven van een maand per categorie, de grootste eerst. */
export function uitgavenPerCategorie(maand: string): CategorieUitgave[] {
  return gegevens.categorieen
    .filter((categorie) => categorie.soort === "uitgave")
    .map((categorie) => ({ categorie, bedragInCent: uitgegevenInCategorie(categorie.id, maand) }))
    .filter((regel) => regel.bedragInCent > 0)
    .sort((a, b) => b.bedragInCent - a.bedragInCent);
}

/* ---------- De laatste dagen (voor de grafieken op het overzicht) ---------- */

/** De transacties vanaf een datum tot en met vandaag. */
function transactiesSinds(vanaf: string): Transactie[] {
  return gegevens.transacties.filter((transactie) => transactie.datum >= vanaf && transactie.datum <= vandaag());
}

/** Inkomsten en uitgaven vanaf een datum tot en met vandaag. */
export function totalenSinds(vanaf: string): Maandtotalen {
  let inkomsten = 0;
  let uitgaven = 0;
  for (const transactie of transactiesSinds(vanaf)) {
    if (isInkomen(transactie)) {
      inkomsten += transactie.bedragInCent;
    } else {
      uitgaven += transactie.bedragInCent;
    }
  }
  return { inkomsten, uitgaven, netto: inkomsten - uitgaven };
}

/** De uitgaven per categorie vanaf een datum tot en met vandaag, de grootste eerst. */
export function uitgavenPerCategorieSinds(vanaf: string): CategorieUitgave[] {
  const recent = transactiesSinds(vanaf);
  return gegevens.categorieen
    .filter((categorie) => categorie.soort === "uitgave")
    .map((categorie) => ({
      categorie,
      bedragInCent: recent.filter((transactie) => transactie.categorieId === categorie.id).reduce((som, transactie) => som + transactie.bedragInCent, 0),
    }))
    .filter((regel) => regel.bedragInCent > 0)
    .sort((a, b) => b.bedragInCent - a.bedragInCent);
}

/* =========================================================
   BUSINESSREGEL 1 — Budgetbewaking
   ok    minder dan 80% gebruikt
   bijna 80% of meer
   op    precies 100%
   over  meer dan 100%
   ========================================================= */

export interface BudgetOverzicht {
  budget: Budget;
  uitgegeven: number;
  rest: number;
  procent: number;
  status: BudgetStatus;
  tekst: string;
}

export function budgetStatus(budget: Budget): BudgetOverzicht {
  const uitgegeven = uitgegevenInCategorie(budget.categorieId, budget.maand);
  const rest = budget.limietInCent - uitgegeven;
  const procent = Math.round((uitgegeven / budget.limietInCent) * 100);

  let status: BudgetStatus = "ok";
  let tekst = `Nog ${formatteerBedrag(rest)} over.`;
  if (uitgegeven > budget.limietInCent) {
    status = "over";
    tekst = `Budget overschreden met ${formatteerBedrag(-rest)}.`;
  } else if (uitgegeven === budget.limietInCent) {
    status = "op";
    tekst = "Budget volledig opgebruikt.";
  } else if (procent >= 80) {
    status = "bijna";
    tekst = `${procent}% gebruikt, nog ${formatteerBedrag(rest)} over.`;
  }
  return { budget, uitgegeven, rest, procent, status, tekst };
}

/** Het budget van een categorie in een maand, als het bestaat. */
export function zoekBudget(categorieId: number, maand: string): Budget | undefined {
  return gegevens.budgetten.find((budget) => budget.categorieId === categorieId && budget.maand === maand);
}

/* ---------- Spaardoelen ---------- */

export function gespaard(spaardoelId: number): number {
  return gegevens.spaarbijdragen
    .filter((bijdrage) => bijdrage.spaardoelId === spaardoelId)
    .reduce((totaal, bijdrage) => totaal + bijdrage.bedragInCent, 0);
}

export function totaalGespaard(): number {
  return gegevens.spaarbijdragen.reduce((totaal, bijdrage) => totaal + bijdrage.bedragInCent, 0);
}

/** Wat moet er deze maand nog gespaard worden volgens de spaarplannen? */
export function nogTeSparen(maand: string): number {
  let totaal = 0;
  for (const doel of gegevens.spaardoelen) {
    const nogNodig = doel.doelInCent - gespaard(doel.id);
    const ditMaandGestort = gegevens.spaarbijdragen
      .filter((bijdrage) => bijdrage.spaardoelId === doel.id && bijdrage.datum.startsWith(maand))
      .reduce((som, bijdrage) => som + bijdrage.bedragInCent, 0);
    const plan = Math.min(doel.perMaandInCent, nogNodig);
    totaal += Math.max(0, plan - ditMaandGestort);
  }
  return totaal;
}

/* ---------- Vaste lasten ---------- */

/** Is deze vaste last in deze maand al betaald? Dan bestaat er een transactie mee. */
export function isBetaald(vasteLast: VasteLast, maand: string): boolean {
  return transactiesInMaand(maand).some((transactie) => transactie.vasteLastId === vasteLast.id);
}

/** De actieve vaste lasten die deze maand nog niet betaald zijn. */
export function openstaandeVasteLasten(maand: string): VasteLast[] {
  return gegevens.vasteLasten
    .filter((vasteLast) => vasteLast.actief && !isBetaald(vasteLast, maand))
    .sort((a, b) => a.dag - b.dag);
}

/* =========================================================
   BUSINESSREGEL 2 — Veilig te besteden
   veilig = saldo van je rekeningen
            - vaste lasten die deze maand nog betaald moeten worden
            - wat je deze maand nog wilt sparen
   Geen dubbeltelling: een betaalde vaste last staat al als transactie
   in het saldo, en telt daarom niet meer mee bij de openstaande.
   ========================================================= */

export interface VeiligTeBesteden {
  saldo: number;
  vasteLasten: number;
  sparen: number;
  bedrag: number;
}

export function veiligTeBesteden(maand: string): VeiligTeBesteden {
  const saldo = totaalSaldo();
  const vasteLasten = openstaandeVasteLasten(maand).reduce((totaal, vasteLast) => totaal + vasteLast.bedragInCent, 0);
  const sparen = nogTeSparen(maand);
  return { saldo, vasteLasten, sparen, bedrag: saldo - vasteLasten - sparen };
}
