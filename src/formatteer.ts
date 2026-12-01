// Moniva — kleine hulpfuncties voor bedragen en datums

/** 123456 cent wordt "€1234,56"; een negatief bedrag krijgt een minteken vooraan. */
export function formatteerBedrag(bedragInCent: number): string {
  const teken = bedragInCent < 0 ? "-" : "";
  return `${teken}€${(Math.abs(bedragInCent) / 100).toFixed(2).replace(".", ",")}`;
}

/** "12,50" of "12.50" uit een formulier wordt 1250 cent. */
export function naarCent(tekst: string): number {
  return Math.round(Number(tekst.replace(",", ".")) * 100);
}

/** 1250 cent wordt "12.50", zoals een invoerveld van type number het verwacht. */
export function naarInvoer(bedragInCent: number): string {
  return (bedragInCent / 100).toFixed(2);
}

/** "2026-11-30" wordt "30/11/2026". */
export function formatteerDatum(datum: string): string {
  const [jaar, maand, dag] = datum.split("-");
  return `${dag}/${maand}/${jaar}`;
}

const MAANDNAMEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"] as const;

/** "2026-11" wordt "november 2026". */
export function formatteerMaand(maand: string): string {
  const [jaar, nummer] = maand.split("-");
  return `${MAANDNAMEN[Number(nummer) - 1] ?? ""} ${jaar}`;
}

/** Een getal met een 0 ervoor als het maar één cijfer heeft: 5 wordt "05". */
function tweeCijfers(getal: number): string {
  return String(getal).padStart(2, "0");
}

/** De datum van vandaag als "2026-11-30" (in de tijdzone van de gebruiker). */
export function vandaag(): string {
  const nu = new Date();
  return `${nu.getFullYear()}-${tweeCijfers(nu.getMonth() + 1)}-${tweeCijfers(nu.getDate())}`;
}

/** De datum van vandaag, maar een jaar later: "2027-11-30". Later mag een transactie niet liggen. */
export function overEenJaar(): string {
  const datum = vandaag();
  return `${Number(datum.slice(0, 4)) + 1}${datum.slice(4)}`;
}

/** De huidige maand als "2026-11". */
export function huidigeMaand(): string {
  return vandaag().slice(0, 7);
}

/** Een maand verschuiven: ("2026-01", -1) wordt "2025-12". */
export function verschuifMaand(maand: string, aantal: number): string {
  const [jaar, nummer] = maand.split("-").map(Number);
  const datum = new Date(jaar ?? 2026, (nummer ?? 1) - 1 + aantal, 1);
  return `${datum.getFullYear()}-${tweeCijfers(datum.getMonth() + 1)}`;
}

/** Een datum een aantal dagen verschuiven: ("2026-12-01", -1) wordt "2026-11-30". */
export function verschuifDag(datum: string, aantal: number): string {
  const [jaar, maand, dag] = datum.split("-").map(Number);
  const nieuw = new Date(jaar ?? 2026, (maand ?? 1) - 1, (dag ?? 1) + aantal);
  return `${nieuw.getFullYear()}-${tweeCijfers(nieuw.getMonth() + 1)}-${tweeCijfers(nieuw.getDate())}`;
}

/** Een datum maken uit een maand en een dag: ("2026-11", 5) wordt "2026-11-05". */
export function datumInMaand(maand: string, dag: number): string {
  return `${maand}-${tweeCijfers(dag)}`;
}
