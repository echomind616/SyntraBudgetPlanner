// Moniva — de twee grafieken van het overzicht, getekend als SVG (zonder grafiekbibliotheek)
// SVG is HTML voor tekeningen: <path> is een lijn, <circle> een cirkel, <text> een tekst.
// Een SVG-element maak je met createElementNS in plaats van createElement.
import type { SaldoPunt } from "./berekeningen.ts";
import { formatteerBedrag, formatteerDatum } from "./formatteer.ts";
import { maak } from "./dom.ts";

const SVG_NAAMRUIMTE = "http://www.w3.org/2000/svg";

/** Een SVG-element maken met zijn attributen, bv. svg("circle", { cx: 10, cy: 10, r: 4 }). */
function svg(tag: string, attributen: { [naam: string]: string | number }): SVGElement {
  const element = document.createElementNS(SVG_NAAMRUIMTE, tag);
  for (const [naam, waarde] of Object.entries(attributen)) {
    element.setAttribute(naam, String(waarde));
  }
  return element;
}

/** Een bedrag zonder cent, voor op de as: 150000 cent wordt "€1500". */
function heleEuro(bedragInCent: number): string {
  return formatteerBedrag(bedragInCent).slice(0, -3);
}

/** Een ronde stap voor de as (1, 2 of 5 maal een macht van 10), zodat er ongeveer drie lijnen staan. */
function mooieStap(bereikInCent: number): number {
  const ruw = Math.max(bereikInCent / 3, 100);
  const macht = 10 ** Math.floor(Math.log10(ruw));
  const deel = ruw / macht;
  if (deel <= 1) {
    return macht;
  }
  if (deel <= 2) {
    return 2 * macht;
  }
  return deel <= 5 ? 5 * macht : 10 * macht;
}

/* =========================================================
   Saldoverloop: een lijn met het saldo per dag.
   Ga je met de muis (of je vinger) over de grafiek, dan toont een
   aanwijzer de datum en het saldo van die dag.
   ========================================================= */

const HOOGTE = 220;
const RAND = { links: 58, rechts: 14, boven: 14, onder: 28 };

export function tekenSaldoGrafiek(houder: HTMLElement, punten: SaldoPunt[]): void {
  const breedte = houder.clientWidth;
  const eerste = punten[0];
  const laatste = punten[punten.length - 1];
  // Is het paneel nog verborgen, dan is de breedte 0: we tekenen bij het openen
  if (breedte === 0 || !eerste || !laatste || punten.length < 2) {
    return;
  }

  // De schaal: van welke waarde tot welke waarde loopt de verticale as?
  const waarden = punten.map((punt) => punt.saldoInCent);
  const stap = mooieStap(Math.max(...waarden) - Math.min(...waarden));
  const onder = Math.floor(Math.min(...waarden) / stap) * stap;
  const boven = Math.max(Math.ceil(Math.max(...waarden) / stap) * stap, onder + stap);

  const vlakBreedte = breedte - RAND.links - RAND.rechts;
  const vlakHoogte = HOOGTE - RAND.boven - RAND.onder;
  const bodem = RAND.boven + vlakHoogte;
  const x = (index: number): number => RAND.links + (index / (punten.length - 1)) * vlakBreedte;
  const y = (saldoInCent: number): number => RAND.boven + (1 - (saldoInCent - onder) / (boven - onder)) * vlakHoogte;

  const tekening = svg("svg", { width: breedte, height: HOOGTE, viewBox: `0 0 ${breedte} ${HOOGTE}`, role: "img", class: "block" });
  tekening.setAttribute("aria-label", `Saldoverloop: van ${formatteerBedrag(eerste.saldoInCent)} op ${formatteerDatum(eerste.datum)} naar ${formatteerBedrag(laatste.saldoInCent)} op ${formatteerDatum(laatste.datum)}.`);

  // Horizontale hulplijnen met het bedrag ervoor
  for (let waarde = onder; waarde <= boven; waarde += stap) {
    tekening.append(svg("line", { x1: RAND.links, x2: breedte - RAND.rechts, y1: y(waarde), y2: y(waarde), class: "stroke-lijn" }));
    const tekst = svg("text", { x: RAND.links - 8, y: y(waarde) + 4, "text-anchor": "end", class: "fill-grijs text-[11px]" });
    tekst.textContent = heleEuro(waarde);
    tekening.append(tekst);
  }

  // Vier datums onder de grafiek: begin, twee tussenin, einde
  const plaatsen = [0, Math.round((punten.length - 1) / 3), Math.round(((punten.length - 1) * 2) / 3), punten.length - 1];
  const ankers = ["start", "middle", "middle", "end"];
  plaatsen.forEach((index, nummer) => {
    const punt = punten[index];
    if (punt) {
      const tekst = svg("text", { x: x(index), y: HOOGTE - 8, "text-anchor": ankers[nummer] ?? "middle", class: "fill-grijs text-[11px]" });
      tekst.textContent = formatteerDatum(punt.datum).slice(0, 5);
      tekening.append(tekst);
    }
  });

  // De lijn zelf, en eronder een licht gekleurd vlak
  const lijn = punten.map((punt, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)} ${y(punt.saldoInCent).toFixed(1)}`).join(" ");
  tekening.append(
    svg("path", { d: `${lijn} L${x(punten.length - 1)} ${bodem} L${x(0)} ${bodem} Z`, class: "fill-accent/10" }),
    svg("path", { d: lijn, fill: "none", "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round", class: "stroke-accent" }),
    svg("circle", { cx: x(punten.length - 1), cy: y(laatste.saldoInCent), r: 5, "stroke-width": 2, class: "fill-accent stroke-paneel" }),
  );

  // De aanwijzer: een verticale lijn, een bolletje en een tekstvak. Verborgen tot je over de grafiek gaat.
  const aanwijzer = svg("g", { visibility: "hidden" });
  const draad = svg("line", { y1: RAND.boven, y2: bodem, class: "stroke-licht/40" });
  const bol = svg("circle", { r: 5, "stroke-width": 2, class: "fill-licht stroke-paneel" });
  aanwijzer.append(draad, bol);
  const vak = maak("div", "pointer-events-none absolute top-0 rounded-md bg-paneel-licht px-3 py-2 text-xs whitespace-nowrap ring-1 ring-lijn");
  vak.hidden = true;
  const vakDatum = maak("p", "text-grijs");
  const vakBedrag = maak("p", "text-sm font-semibold text-licht");
  vak.append(vakDatum, vakBedrag);

  // Een doorzichtig vlak over de hele grafiek vangt de bewegingen van muis of vinger op
  const vangnet = svg("rect", { x: RAND.links, y: 0, width: vlakBreedte, height: HOOGTE, fill: "transparent" });
  vangnet.addEventListener("pointermove", (event) => {
    if (!(event instanceof PointerEvent)) {
      return;
    }
    // Welke dag ligt het dichtst bij de muis?
    const afstand = event.clientX - tekening.getBoundingClientRect().left - RAND.links;
    const index = Math.min(punten.length - 1, Math.max(0, Math.round((afstand / vlakBreedte) * (punten.length - 1))));
    const punt = punten[index];
    if (!punt) {
      return;
    }
    draad.setAttribute("x1", String(x(index)));
    draad.setAttribute("x2", String(x(index)));
    bol.setAttribute("cx", String(x(index)));
    bol.setAttribute("cy", String(y(punt.saldoInCent)));
    aanwijzer.setAttribute("visibility", "visible");
    vakDatum.textContent = formatteerDatum(punt.datum);
    vakBedrag.textContent = formatteerBedrag(punt.saldoInCent);
    vak.hidden = false;
    // Het tekstvak volgt de aanwijzer, maar blijft binnen de grafiek
    vak.style.left = `${Math.min(Math.max(x(index) - vak.offsetWidth / 2, 0), breedte - vak.offsetWidth)}px`;
  });
  vangnet.addEventListener("pointerleave", () => {
    aanwijzer.setAttribute("visibility", "hidden");
    vak.hidden = true;
  });

  tekening.append(aanwijzer, vangnet);
  houder.replaceChildren(tekening, vak);
}

/* =========================================================
   Uitgaven per categorie: een ring met het totaal in het midden,
   en ernaast een lijst met de naam, het bedrag en het aandeel.
   ========================================================= */

export interface RingDeel {
  naam: string;
  kleur: string;
  bedragInCent: number;
}

const STRAAL = 80;
const OMTREK = 2 * Math.PI * STRAAL;

export function tekenRing(houder: HTMLElement, lijst: HTMLElement, delen: RingDeel[], ondertitel: string): void {
  const totaal = delen.reduce((som, deel) => som + deel.bedragInCent, 0);
  lijst.replaceChildren();
  if (totaal === 0) {
    houder.replaceChildren(maak("p", "grid size-full place-items-center rounded-full text-center text-sm text-grijs ring-1 ring-lijn", "Nog geen uitgaven in de laatste 30 dagen."));
    return;
  }

  const tekening = svg("svg", { viewBox: "0 0 200 200", role: "img", class: "uitgavenring size-full -rotate-90" });
  tekening.setAttribute("aria-label", `Uitgaven van de laatste 30 dagen: ${formatteerBedrag(totaal)}, verdeeld over ${delen.length} categorieën. De bedragen staan in de lijst ernaast.`);

  // Elk deel is een cirkel waarvan maar een stuk van de rand getekend wordt (stroke-dasharray).
  // Tussen twee delen blijft 2 px open, zodat je ze ook zonder kleur uit elkaar houdt.
  let begin = 0;
  for (const deel of delen) {
    const lengte = (deel.bedragInCent / totaal) * OMTREK;
    const procent = Math.round((deel.bedragInCent / totaal) * 100);
    const boog = svg("circle", { cx: 100, cy: 100, r: STRAAL, fill: "none", "stroke-width": 22, stroke: deel.kleur });
    boog.setAttribute("stroke-dasharray", `${Math.max(lengte - (delen.length > 1 ? 2 : 0), 1)} ${OMTREK}`);
    boog.setAttribute("stroke-dashoffset", String(-begin));
    const titel = svg("title", {});
    titel.textContent = `${deel.naam}: ${formatteerBedrag(deel.bedragInCent)} (${procent}%)`;
    boog.append(titel);
    tekening.append(boog);
    begin += lengte;

    // De lijst ernaast: een vierkantje in de kleur, de naam, het bedrag en het aandeel
    const rij = maak("li", "flex items-center gap-2");
    const vierkantje = maak("span", "size-3 shrink-0 rounded-sm");
    vierkantje.style.backgroundColor = deel.kleur;
    rij.append(vierkantje, maak("span", "min-w-0 flex-1 truncate", deel.naam), maak("span", "font-semibold whitespace-nowrap", formatteerBedrag(deel.bedragInCent)), maak("span", "w-9 text-right text-grijs", `${procent}%`));
    lijst.append(rij);
  }

  // Het totaal in het midden van de ring
  const midden = maak("div", "pointer-events-none absolute inset-0 grid place-content-center text-center");
  midden.append(maak("p", "text-xs font-semibold tracking-widest text-grijs uppercase", "Uitgegeven"), maak("p", "font-display text-3xl", heleEuro(totaal)), maak("p", "text-xs text-grijs", ondertitel));
  houder.replaceChildren(tekening, midden);
}
