// Moniva — pagina Overzicht: in één oogopslag wat je hebt en wat je veilig kan uitgeven
import { gegevens } from "../opslag.ts";
import { budgetStatus, categorieNaam, isInkomen, maandTotalen, nieuwsteEerst, openstaandeVasteLasten, totaalGespaard, veiligTeBesteden } from "../berekeningen.ts";
import { formatteerBedrag, formatteerDatum, formatteerMaand, huidigeMaand } from "../formatteer.ts";
import { legeRegel, maak, maakKnop, zoek } from "../dom.ts";
import { betaalVasteLast } from "./vastelasten.ts";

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
  const veiligBedrag = zoek<HTMLElement>("#ov-veilig");
  veiligBedrag.textContent = formatteerBedrag(veilig.bedrag);
  veiligBedrag.classList.toggle("text-red-300", veilig.bedrag < 0);
  veiligBedrag.classList.toggle("text-lime", veilig.bedrag >= 0);
  zoek<HTMLElement>("#ov-veilig-tekst").textContent =
    veilig.bedrag < 0
      ? "Opgelet: je hebt te weinig geld voor je vaste lasten en je spaarplan. Vermijd extra uitgaven."
      : "Dit kan je deze maand nog uitgeven zonder je vaste lasten of spaarplan in gevaar te brengen.";
  zoek<HTMLElement>("#ov-saldo").textContent = formatteerBedrag(veilig.saldo);
  zoek<HTMLElement>("#ov-vastelasten").textContent = formatteerBedrag(veilig.vasteLasten);
  zoek<HTMLElement>("#ov-sparen").textContent = formatteerBedrag(veilig.sparen);

  // Deze maand
  const totalen = maandTotalen(maand);
  zoek<HTMLElement>("#ov-groet").textContent = `${groet()} · ${formatteerMaand(maand)}`;
  zoek<HTMLElement>("#ov-maand").textContent = `Deze maand`;
  zoek<HTMLElement>("#ov-inkomsten").textContent = formatteerBedrag(totalen.inkomsten);
  zoek<HTMLElement>("#ov-uitgaven").textContent = formatteerBedrag(totalen.uitgaven);
  zoek<HTMLElement>("#ov-gespaard").textContent = formatteerBedrag(totaalGespaard());

  tekenBudgetWaarschuwingen(maand);
  tekenOpenstaand(maand);
  tekenLaatste();
}

/** Alleen de budgetten van deze maand die op 80% of meer staan (businessregel 1). */
function tekenBudgetWaarschuwingen(maand: string): void {
  const lijst = zoek<HTMLElement>("#ov-budgetten");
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
    const balk = maak("div", "h-2 overflow-hidden rounded-full bg-papier");
    const vulling = maak("div", `h-full rounded-full ${STATUS_KLEUREN[overzicht.status]}`);
    vulling.style.width = `${Math.min(overzicht.procent, 100)}%`;
    balk.append(vulling);
    li.append(kop, balk, maak("p", "mt-1 text-sm text-grijs", overzicht.tekst));
    lijst.append(li);
  }
}

/** De vaste lasten die deze maand nog betaald moeten worden. */
function tekenOpenstaand(maand: string): void {
  const lijst = zoek<HTMLElement>("#ov-openstaand");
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
    rechts.append(maak("span", "font-semibold", formatteerBedrag(vasteLast.bedragInCent)), maakKnop("Betaald", "bi-check2", "betaal", String(vasteLast.id)));
    li.append(tekst, rechts);
    lijst.append(li);
  }
}

/** De vijf nieuwste transacties. */
function tekenLaatste(): void {
  const lijst = zoek<HTMLElement>("#ov-laatste");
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

/** Event delegation: één luisteraar voor alle knoppen "Betaald" op deze pagina. */
export function startOverzicht(): void {
  zoek<HTMLElement>("#ov-openstaand").addEventListener("click", (event) => {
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
}
