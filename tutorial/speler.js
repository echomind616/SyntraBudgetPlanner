// Moniva — de speler van de twee video's (index.html en database.html).
// Dit bestand regelt alles wat de video's delen: de stappen na elkaar afspelen, de stem en de
// ondertitels, het doek tussen twee stappen, en de knoppen (snelheid, geluid, pauze, opnieuw).
// Elke video roept onderaan startSpeler({...}) aan met haar eigen stappen.
//   ?scene=3   springt meteen naar stap 3

const $ = (id) => document.getElementById(id);
const podium = $("podium"), ondertitel = $("ondertitel");

let SPELER = null;      // de instellingen van deze video (zie startSpeler)
let TEKST = null;       // de teksten van deze video, geladen uit stem.json
let beurt = 0;          // dit getal verhogen stopt de tijdlijn die bezig is
let gepauzeerd = false;
let meteen = false;     // true terwijl we zonder wachten de vorige stappen inhalen
let geluid = true;      // de knop "Geluid" zet de stem aan of uit; de ondertitels blijven altijd
let tempo = 1;
const TEMPOS = [1, 1.2, 1.5, 2];
const rustig = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function zetTempo(nieuw) {
  tempo = nieuw;
  $("snelheid").textContent = `Snelheid ${String(tempo).replace(".", ",")}×`;
  podium.style.setProperty("--doof", `${0.55 / tempo}s`);
  SPELER.zetSnelheid?.(tempo);
}

/* ---------- Wachten, de ondertitel en de stem ---------- */

class Gestopt extends Error {}
/** Wachten, in stukjes van 40 ms: zo kan de video op pauze, en stopt ze als er een andere stap gekozen is. */
async function wacht(ms, id) {
  if (meteen) return;
  let rest = (rustig() ? Math.min(ms, 400) : ms) / tempo;
  while (rest > 0) {
    await new Promise((klaar) => setTimeout(klaar, 40));
    if (id !== beurt) throw new Gestopt();
    if (!gepauzeerd) rest -= 40;
  }
}

/** De ondertitel. Tekst tussen *sterretjes* krijgt de accentkleur. */
function zeg(tekst) {
  ondertitel.replaceChildren();
  tekst.split("*").forEach((deel, index) => ondertitel.append(index % 2 === 1 ? Object.assign(document.createElement("b"), { textContent: deel }) : deel));
  ondertitel.classList.toggle("aan", tekst !== "");
}

/** Een fragment afspelen (audio/<video>/<nummer>.mp3). De belofte is klaar als de stem uitgesproken is, of meteen als er geen geluid is. */
function spreek(nummer, id) {
  if (meteen || !geluid) return Promise.resolve();
  return new Promise((klaar) => {
    const audio = new Audio(`audio/${SPELER.video}/${nummer}.mp3`);
    audio.playbackRate = tempo;
    const stop = () => { clearInterval(bewaker); klaar(); };
    // Elke 100 ms nakijken: is er een andere stap gekozen, staat het geluid uit, of staat de video op pauze?
    const bewaker = setInterval(() => {
      if (id !== beurt || !geluid) { audio.pause(); stop(); }
      else if (gepauzeerd && !audio.paused) audio.pause();
      else if (!gepauzeerd && audio.paused && !audio.ended) audio.play().catch(stop);
    }, 100);
    audio.addEventListener("ended", stop);
    audio.addEventListener("error", stop);   // het bestand ontbreekt: gewoon verder zonder stem
    audio.play().catch(stop);                // de browser houdt geluid tegen: verder zonder stem
  });
}

/**
 * Eén regel van het verhaal, bv. stap("2.1", id, actie): de stem start, de ondertitel verschijnt,
 * de actie loopt, en we wachten tot de stem uitgesproken is. De teksten staan in stem.json.
 */
async function stap(nummer, id, doe = async () => {}) {
  const stem = spreek(nummer, id);
  zeg(TEKST[nummer].ondertitel);
  await doe();
  await stem;
  if (id !== beurt) throw new Gestopt();
  await wacht(300, id);
  SPELER.naElkeStap?.();
}

/* ---------- Het doek tussen twee stappen ---------- */

/** Het doek dicht, met het nummer en de naam van de stap, en de lijst van alle stappen eronder. */
function sluitDoek(nummer) {
  const scene = SPELER.scenes[nummer];
  const echte = SPELER.scenes.filter((kandidaat) => !kandidaat.extra);
  zeg("");
  $("doek-nummer").textContent = scene.extra ? "Extra" : `Stap ${nummer + 1} van ${echte.length}`;
  $("doek-naam").textContent = scene.naam;
  $("doek-stappen").replaceChildren(...echte.map((kandidaat, index) => {
    const li = Object.assign(document.createElement("li"), { textContent: `${index + 1}. ${kandidaat.kort}` });
    if (index < nummer) li.className = "geweest";
    if (index === nummer) li.className = "nu";
    return li;
  }));
  $("doek").classList.add("aan");
}
async function wissel(nummer, id) {
  sluitDoek(nummer);
  await wacht(2000, id);
  SPELER.voorElkeScene?.(); // achter het doek: alles leeg voor de nieuwe stap
  $("doek").classList.remove("aan");
  await wacht(650, id);
}

/* ---------- Afspelen ---------- */

function toonScene(nummer) {
  const scene = SPELER.scenes[nummer];
  // In de balk: kort en vet het nummer van de stap, ernaast de volledige naam
  $("scene-naam").textContent = scene.extra ? scene.kort : `${nummer + 1}. ${scene.kort}`;
  $("scene-nummer").textContent = scene.naam;
  [...$("stippen").children].forEach((stip, index) => {
    stip.classList.toggle("geweest", index < nummer);
    stip.setAttribute("aria-current", String(index === nummer));
  });
}

async function speel(vanaf) {
  const id = ++beurt;
  toonScene(vanaf);
  sluitDoek(vanaf);
  try {
    for (const kaart of [$("startkaart"), $("eindkaart")]) kaart.style.opacity = "0";
    await wacht(550, id);
    for (const kaart of [$("startkaart"), $("eindkaart")]) { kaart.hidden = true; kaart.style.opacity = ""; }
    if (TEKST === null) TEKST = (await (await fetch("stem.json")).json())[SPELER.video];
    await SPELER.bereidVoor();
    if (id !== beurt) return;
    // Begint de video niet bij stap 1, dan spelen de vorige stappen eerst af zonder wachten, achter het doek.
    // Zo staat alles klaar zoals het verhaal het verwacht (bv. de uitgave van stap 2 is al toegevoegd).
    meteen = true;
    try { for (let nummer = 0; nummer < vanaf; nummer++) await SPELER.scenes[nummer].fn(id); }
    finally { meteen = false; }
    for (let nummer = vanaf; nummer < SPELER.scenes.length; nummer++) {
      toonScene(nummer);
      await wissel(nummer, id);
      await SPELER.scenes[nummer].fn(id);
      await wacht(500, id);
    }
    zeg("");
    $("doek-nummer").textContent = ""; $("doek-naam").textContent = ""; $("doek-stappen").replaceChildren();
    $("doek").classList.add("aan");
    await wacht(700, id);
    $("eindkaart").hidden = false;
    $("doek").classList.remove("aan");
    SPELER.naAfloop?.();
  } catch (fout) {
    if (fout instanceof Gestopt) return; // een andere stap werd gekozen
    $("foutkaart").hidden = false;
    console.error(fout);
  }
}

/** Het podium verkleinen tot het in het venster past. */
function pasAan() {
  const zaal = $("zaal");
  podium.style.transform = `translate(-50%, -50%) scale(${Math.min(zaal.clientWidth / 1300, zaal.clientHeight / 740, 1)})`;
}

/**
 * De speler starten. Elke video geeft mee:
 *   video        de naam van de video in stem.json en van de map met geluid ("rondleiding" of "database")
 *   scenes       de stappen: { kort, naam, fn, extra } — fn(id) speelt de stap af
 *   bereidVoor   wordt uitgevoerd voor elke keer afspelen (alles laden en terug op nul zetten)
 *   voorElkeScene (mag ontbreken) opruimen achter het doek, net voor een stap begint
 *   naElkeStap   (mag ontbreken) opruimen na elke regel van het verhaal
 *   naAfloop     (mag ontbreken) opruimen als de video uit is
 *   zetSnelheid  (mag ontbreken) eigen animaties aanpassen aan de snelheid
 */
function startSpeler(instellingen) {
  SPELER = instellingen;
  SPELER.scenes.forEach((scene, nummer) => {
    const stip = document.createElement("button");
    stip.type = "button";
    stip.title = scene.extra ? scene.naam : `${nummer + 1}. ${scene.naam}`;
    stip.setAttribute("aria-label", scene.extra ? scene.naam : `Stap ${nummer + 1}: ${scene.naam}`);
    if (scene.extra) stip.className = "extra";
    stip.addEventListener("click", () => speel(nummer));
    $("stippen").append(stip);
  });
  for (const knop of ["start", "opnieuw", "nogeens"]) $(knop).addEventListener("click", () => speel(0));
  $("snelheid").addEventListener("click", () => zetTempo(TEMPOS[(TEMPOS.indexOf(tempo) + 1) % TEMPOS.length]));
  zetTempo(tempo);
  $("geluid").addEventListener("click", () => {
    geluid = !geluid;
    $("geluid").setAttribute("aria-pressed", String(geluid));
    $("geluid").textContent = geluid ? "Geluid aan" : "Geluid uit";
  });
  $("pauze").addEventListener("click", () => {
    gepauzeerd = !gepauzeerd;
    $("pauze").setAttribute("aria-pressed", String(gepauzeerd));
    $("pauze").textContent = gepauzeerd ? "Verder" : "Pauze";
  });
  addEventListener("resize", pasAan);
  pasAan();

  // ?scene=3 start meteen bij stap 3. Rechtstreeks vanaf de schijf (file:) werkt de video niet: dan de uitleg tonen.
  const gevraagd = Number(new URLSearchParams(location.search).get("scene"));
  if (location.protocol === "file:") $("foutkaart").hidden = false;
  else if (Number.isInteger(gevraagd) && gevraagd >= 1 && gevraagd <= SPELER.scenes.length) speel(gevraagd - 1);
}
