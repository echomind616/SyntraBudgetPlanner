/* =========================================================
   landing.js — scroll-animaties voor de startpagina
   ---------------------------------------------------------
   Vertaling van de Finestar-effecten naar lichte, eigen JS
   (zonder GSAP, zodat alles eenvoudig uit te leggen is):
   - kolommen met cijfers die elk aan een eigen snelheid
     omhoog of omlaag schuiven (parallax)
   - een cirkel die vergroot van 1.00 naar 1.30
   - een donkere overlay die invloeit
   - hero-tekst die vervaagt en opschuift
   - woorden die oplichten tijdens het scrollen
   - elementen die verschijnen (IntersectionObserver)
   ========================================================= */

(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Cijferkolommen opbouwen ---------- */
  const reels = document.querySelector("[data-reels]");
  const columnCount = window.innerWidth < 768 ? 5 : 8;
  const symbols = "0123456789€%".split("");
  reels.style.setProperty("--cols", columnCount);

  const columns = [];
  for (let c = 0; c < columnCount; c++) {
    const column = document.createElement("div");
    column.className = "l-reel";
    // Vaste "willekeurige" reeks per kolom (zelfde bij elke paginalading)
    for (let i = 0; i < 10; i++) {
      const span = document.createElement("span");
      span.textContent = symbols[(c * 7 + i * 5) % symbols.length];
      if ((c + i) % 9 === 4) span.classList.add("is-accent");
      column.appendChild(span);
    }
    reels.appendChild(column);
    // Even kolommen omhoog, oneven omlaag; elk een andere snelheid
    const direction = c % 2 === 0 ? -1 : 1;
    const speed = [0.55, 0.25, 0.3, 0.22, 0.5, 0.24, 0.3, 0.23][c % 8];
    columns.push({ element: column, speed: speed * direction });
  }

  /* ---------- 2. Woorden splitsen voor de statement-tekst ---------- */
  const statement = document.querySelector("[data-words]");
  statement.innerHTML = statement.textContent
    .split(" ")
    .map((word) => `<span class="w">${word}</span>`)
    .join(" ");
  const words = statement.querySelectorAll(".w");

  /* ---------- 3. Elementen verschijnen bij scrollen ---------- */
  const revealItems = document.querySelectorAll(".reveal-on-scroll");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- 4. Teller in de "veilig te besteden"-sectie ---------- */
  const counter = document.querySelector("[data-count-to]");
  const format = (value) => new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" }).format(value);
  let counted = false;
  const countUp = () => {
    counted = true;
    const target = Number(counter.dataset.countTo);
    if (reduceMotion) return (counter.textContent = format(target));
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / 1200);
      counter.textContent = format(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (reduceMotion) {
    words.forEach((w) => w.classList.add("on"));
    countUp();
    return;
  }

  /* ---------- 5. Scroll-gekoppelde animaties (één rAF-lus) ---------- */
  const hero = document.querySelector("[data-hero]");
  const heroContent = document.querySelector("[data-hero-content]");
  const overlay = document.querySelector("[data-fade-in]");
  const orb = document.querySelector("[data-scale]");
  let ticking = false;

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

  function update() {
    ticking = false;
    const scrollY = window.scrollY;
    const viewport = window.innerHeight;

    // Hero-voortgang: 0 bovenaan, 1 wanneer de sticky hero voorbij is
    const heroRange = hero.offsetHeight - viewport;
    const progress = clamp(scrollY / heroRange);

    columns.forEach((column) => {
      column.element.style.transform = `translate3d(0, ${scrollY * column.speed}px, 0)`;
    });
    orb.style.transform = `translate3d(0, ${scrollY * -0.15}px, 0) scale(${1 + progress * 0.3})`;
    overlay.style.opacity = 0.35 + progress * 0.65;
    heroContent.style.transform = `translate3d(0, ${progress * -60}px, 0)`;
    heroContent.style.opacity = 1 - clamp((progress - 0.55) / 0.45);

    // Woorden lichten één voor één op terwijl de tekst door het beeld schuift
    const rect = statement.getBoundingClientRect();
    const wordProgress = clamp((viewport * 0.85 - rect.top) / (rect.height + viewport * 0.35));
    const litCount = Math.round(wordProgress * words.length);
    words.forEach((word, index) => word.classList.toggle("on", index < litCount));

    if (!counted && counter.getBoundingClientRect().top < viewport * 0.8) countUp();
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", update);
  update();
})();
