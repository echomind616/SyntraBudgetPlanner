// Moniva — pagina Overzicht: in één oogopslag wat je hebt en wat je veilig kan uitgeven
import { gegevens } from "../opslag.ts";
import { budgetStatus, categorieNaam, isInkomen, maandTotalen, nieuwsteEerst, openstaandeVasteLasten, saldoVerloop, totaalGespaard, totalenSinds, uitgavenPerCategorieSinds, veiligTeBesteden } from "../berekeningen.ts";
import { formatteerBedrag, formatteerDatum, formatteerMaand, huidigeMaand, vandaag, verschuifDag } from "../formatteer.ts";
import { legeRegel, maak, maakBalk, maakKnop, zoek } from "../dom.ts";
import { betaalVasteLast } from "./vastelasten.ts";
import { tekenRing, tekenSaldoGrafiek, type RingDeel } from "../grafieken.ts";
import { isZichtbaar, zetZichtbaar } from "../voorkeuren.ts";

/** Goedemorgen, goedemiddag of goedenavond, volgens het uur. */
function groet(): string {
  const uur = new Date().getHours();
  if (uur < 12) {
    return "Goedemorgen";
  }
  return uur < 18 ? "Goedemiddag" : "Goedenavond";
}

/** Welke kleur hoort bij welke budgetstatus? */
const STATUS_KLEUREN = {
  ok: "bg-goed",
  bijna: "bg-let-op",
  op: "bg-let-op",
  over: "bg-fout",
} as const;

export function tekenOverzicht(): void {
  const maand = huidigeMaand();

  // Veilig te besteden (businessregel 2)
  const veilig = veiligTeBesteden(maand);
  const veiligBedrag = zoek("#ov-veilig", HTMLElement);
  veiligBedrag.textContent = formatteerBedrag(veilig.bedrag);
  veiligBedrag.classList.toggle("text-fout", veilig.bedrag < 0);
  veiligBedrag.classList.toggle("text-accent", veilig.bedrag >= 0);
  zoek("#ov-veilig-tekst", HTMLElement).textContent =
    veilig.bedrag < 0
      ? "Opgelet: je hebt te weinig geld voor je vaste lasten en je spaarplan. Vermijd extra uitgaven."
      : "Dit kan je deze maand nog uitgeven zonder je vaste lasten of spaarplan in gevaar te brengen.";
  zoek("#ov-saldo", HTMLElement).textContent = formatteerBedrag(veilig.saldo);
  zoek("#ov-vastelasten", HTMLElement).textContent = formatteerBedrag(veilig.vasteLasten);
  zoek("#ov-sparen", HTMLElement).textContent = formatteerBedrag(veilig.sparen);

  // Deze maand
  const totalen = maandTotalen(maand);
  zoek("#ov-groet", HTMLElement).textContent = `${groet()} · ${formatteerMaand(maand)}`;
  zoek("#ov-maand", HTMLElement).textContent = `Deze maand`;
  zoek("#ov-inkomsten", HTMLElement).textContent = formatteerBedrag(totalen.inkomsten);
  zoek("#ov-uitgaven", HTMLElement).textContent = formatteerBedrag(totalen.uitgaven);
  zoek("#ov-gespaard", HTMLElement).textContent = formatteerBedrag(totaalGespaard());

  tekenBudgetWaarschuwingen(maand);
  tekenOpenstaand(maand);
  tekenLaatste();
  toonBlokken();
  tekenGrafieken();
}

/* ---------- Dashboard aanpassen ---------- */

/** Elk blok met data-blok tonen of verbergen volgens de voorkeuren, en de schakelaars juist zetten. */
function toonBlokken(): void {
  for (const blok of document.querySelectorAll<HTMLElement>("#overzicht [data-blok]")) {
    blok.hidden = !isZichtbaar(blok.dataset.blok ?? "");
  }
  for (const vakje of document.querySelectorAll<HTMLInputElement>("#ov-aanpassen input[data-blok-schakelaar]")) {
    vakje.checked = isZichtbaar(vakje.dataset.blokSchakelaar ?? "");
  }
}

/* ---------- De grafieken ---------- */

/** Beide grafieken gaan over dezelfde periode: de laatste 30 dagen tot en met vandaag. */
const AANTAL_DAGEN = 30;
const MEESTE_DELEN = 5;

/** De twee grafieken tekenen. Een blok dat uit staat, slaan we over. */
function tekenGrafieken(): void {
  if (isZichtbaar("saldo")) {
    tekenSaldo();
  }
  if (isZichtbaar("uitgaven")) {
    tekenUitgaven();
  }
}

/** Het saldoverloop, met erbij wat er veranderde en wanneer het saldo het laagst stond. */
function tekenSaldo(): void {
  const punten = saldoVerloop(AANTAL_DAGEN);
  tekenSaldoGrafiek(zoek("#ov-saldo-grafiek", HTMLElement), punten);

  const eerste = punten[0];
  const laatste = punten[punten.length - 1];
  if (!eerste || !laatste) {
    return;
  }
  const verschil = laatste.saldoInCent - eerste.saldoInCent;
  const tekst = zoek("#ov-saldo-verschil", HTMLElement);
  tekst.textContent = `${verschil >= 0 ? "▲ +" : "▼ −"}${formatteerBedrag(Math.abs(verschil))} in ${AANTAL_DAGEN} dagen`;
  tekst.classList.toggle("text-goed", verschil >= 0);
  tekst.classList.toggle("text-fout", verschil < 0);

  // Het laagste punt: daar was er het minste ruimte
  const laagste = punten.reduce((minst, punt) => (punt.saldoInCent < minst.saldoInCent ? punt : minst), eerste);
  zoek("#ov-saldo-laagste", HTMLElement).textContent = `Laagste saldo: ${formatteerBedrag(laagste.saldoInCent)} op ${formatteerDatum(laagste.datum)}.${laagste.saldoInCent < 0 ? " Toen stond je in het rood." : ""}`;
}

/** De uitgaven van de laatste 30 dagen per categorie: de vijf grootste, de rest samen als "Andere". */
function tekenUitgaven(): void {
  const vanaf = verschuifDag(vandaag(), -(AANTAL_DAGEN - 1));
  const uitgaven = uitgavenPerCategorieSinds(vanaf);
  const delen: RingDeel[] = uitgaven.slice(0, MEESTE_DELEN).map((regel) => ({ naam: regel.categorie.naam, kleur: regel.categorie.kleur, bedragInCent: regel.bedragInCent }));
  const rest = uitgaven.slice(MEESTE_DELEN).reduce((som, regel) => som + regel.bedragInCent, 0);
  if (rest > 0) {
    delen.push({ naam: "Andere", kleur: "#8a90a0", bedragInCent: rest });
  }
  const totalen = totalenSinds(vanaf);
  const ondertitel = totalen.inkomsten > 0 ? `${Math.round((totalen.uitgaven / totalen.inkomsten) * 100)}% van je inkomsten` : "nog geen inkomsten";
  tekenRing(zoek("#ov-ring", HTMLElement), zoek("#ov-ring-lijst", HTMLElement), delen, ondertitel);
}

/** Alleen de budgetten van deze maand die op 80% of meer staan (businessregel 1). */
function tekenBudgetWaarschuwingen(maand: string): void {
  const lijst = zoek("#ov-budgetten", HTMLElement);
  lijst.replaceChildren();
  const waarschuwingen = gegevens.budgetten
    .filter((budget) => budget.maand === maand)
    .map(budgetStatus)
    .filter((overzicht) => overzicht.status !== "ok")
    .sort((a, b) => b.procent - a.procent);

  if (waarschuwingen.length === 0) {
    lijst.append(legeRegel("Alle budgetten zijn in orde. 👍"));
    return;
  }
  for (const overzicht of waarschuwingen) {
    const li = maak("li", "");
    const kop = maak("div", "mb-1 flex justify-between text-sm");
    kop.append(maak("span", "font-semibold", categorieNaam(overzicht.budget.categorieId)), maak("span", "text-grijs", `${overzicht.procent}%`));
    li.append(kop, maakBalk(overzicht.procent, STATUS_KLEUREN[overzicht.status]), maak("p", "mt-1 text-sm text-grijs", overzicht.tekst));
    lijst.append(li);
  }
}

/** De vaste lasten die deze maand nog betaald moeten worden. */
function tekenOpenstaand(maand: string): void {
  const lijst = zoek("#ov-openstaand", HTMLElement);
  lijst.replaceChildren();
  const openstaand = openstaandeVasteLasten(maand);
  if (openstaand.length === 0) {
    lijst.append(legeRegel("Alle vaste lasten van deze maand zijn betaald."));
    return;
  }
  for (const vasteLast of openstaand) {
    const li = maak("li", "flex items-center justify-between gap-3 py-3");
    const tekst = maak("div", "");
    tekst.append(maak("p", "font-medium", vasteLast.naam), maak("p", "text-sm text-grijs", `Op de ${vasteLast.dag}e van de maand`));
    const rechts = maak("div", "flex items-center gap-3");
    rechts.append(maak("span", "font-semibold", formatteerBedrag(vasteLast.bedragInCent)), maakKnop("Betalen", "bi-check2", "betaal", String(vasteLast.id)));
    li.append(tekst, rechts);
    lijst.append(li);
  }
}

/** De vijf nieuwste transacties. */
function tekenLaatste(): void {
  const lijst = zoek("#ov-laatste", HTMLElement);
  lijst.replaceChildren();
  const laatste = [...gegevens.transacties].sort(nieuwsteEerst).slice(0, 5);
  if (laatste.length === 0) {
    lijst.append(legeRegel("Nog geen transacties."));
    return;
  }
  for (const transactie of laatste) {
    const inkomen = isInkomen(transactie);
    const li = maak("li", "flex items-center justify-between gap-3 py-3");
    const tekst = maak("div", "");
    tekst.append(maak("p", "font-medium", transactie.omschrijving), maak("p", "text-sm text-grijs", `${formatteerDatum(transactie.datum)} · ${categorieNaam(transactie.categorieId)}`));
    const bedrag = maak("span", inkomen ? "font-semibold text-goed" : "font-semibold", `${inkomen ? "+" : "-"} ${formatteerBedrag(transactie.bedragInCent)}`);
    li.append(tekst, bedrag);
    lijst.append(li);
  }
}

/** Event delegation: één luisteraar voor alle knoppen "Betalen" op deze pagina. */
export function startOverzicht(): void {
  zoek("#ov-openstaand", HTMLElement).addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const knop = event.target.closest<HTMLButtonElement>("button[data-actie='betaal']");
    if (!knop) {
      return;
    }
    betaalVasteLast(Number(knop.dataset.id));
    tekenOverzicht();
  });

  // Een schakelaar van "Dashboard aanpassen": de keuze bewaren en het overzicht opnieuw tekenen
  zoek("#ov-aanpassen", HTMLElement).addEventListener("change", (event) => {
    const vakje = event.target;
    if (vakje instanceof HTMLInputElement && vakje.dataset.blokSchakelaar) {
      zetZichtbaar(vakje.dataset.blokSchakelaar, vakje.checked);
      tekenOverzicht();
    }
  });

  // Het menu "Dashboard aanpassen" sluit vanzelf als je ernaast klikt
  const menu = zoek("#ov-aanpassen", HTMLDetailsElement);
  document.addEventListener("click", (event) => {
    if (event.target instanceof Node && !menu.contains(event.target)) {
      menu.open = false;
    }
  });

  // De saldografiek wordt in echte pixels getekend: bij een andere vensterbreedte opnieuw tekenen
  window.addEventListener("resize", () => {
    if (!zoek("#overzicht", HTMLElement).hidden) {
      tekenGrafieken();
    }
  });
}
