// Moniva — de vorm van alle gegevens (cursus TypeScript, hoofdstuk 4 en 6)
// Elke interface komt overeen met één tabel in de database (zie database/schema.sql).
// Bedragen staan in cent, als geheel getal: zo zijn er geen afrondingsfouten.

/** Een categorie is voor inkomsten of voor uitgaven. */
export type Soort = "inkomen" | "uitgave";

/** De soorten rekeningen die Moniva kent. */
export type RekeningType = "betaalrekening" | "cash";

/** Hoe ver een budget opgebruikt is (businessregel 1). */
export type BudgetStatus = "ok" | "bijna" | "op" | "over";

export interface Rekening {
  readonly id: number;
  naam: string;
  type: RekeningType;
  beginsaldoInCent: number;
}

export interface Categorie {
  readonly id: number;
  naam: string;
  soort: Soort;
  kleur: string;
}

export interface Transactie {
  readonly id: number;
  datum: string; // "2026-11-30"
  omschrijving: string;
  bedragInCent: number; // altijd positief; of het inkomen of uitgave is, volgt uit de categorie
  categorieId: number;
  rekeningId: number;
  vasteLastId?: number; // ingevuld als de transactie de betaling van een vaste last is
}

/** Eén budget per categorie per maand (in de database: UNIQUE op categorienr + maand). */
export interface Budget {
  readonly id: number;
  categorieId: number;
  maand: string; // "2026-11"
  limietInCent: number;
}

export interface Spaardoel {
  readonly id: number;
  naam: string;
  doelInCent: number;
  perMaandInCent: number;
  streefdatum: string;
}

export interface Spaarbijdrage {
  readonly id: number;
  spaardoelId: number;
  rekeningId: number;
  datum: string;
  bedragInCent: number;
}

/** Een vaste last komt elke maand terug, op een vaste dag. */
export interface VasteLast {
  readonly id: number;
  naam: string;
  bedragInCent: number;
  dag: number; // 1 tot 28
  categorieId: number;
  rekeningId: number;
  actief: boolean;
}

/** Alle gegevens van de app samen: zo staan ze in localStorage. */
export interface Gegevens {
  rekeningen: Rekening[];
  categorieen: Categorie[];
  transacties: Transactie[];
  budgetten: Budget[];
  spaardoelen: Spaardoel[];
  spaarbijdragen: Spaarbijdrage[];
  vasteLasten: VasteLast[];
}
