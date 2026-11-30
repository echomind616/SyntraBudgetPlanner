/* =========================================================
   app.js — opstart, navigatie (hash-router) en zijbalk
   ---------------------------------------------------------
   Elke pagina staat in js/pages/ en registreert zich in het
   object Pages met een titel en een render()-functie.
   De URL-hash (#transacties, #budgetten, ...) bepaalt welke
   pagina getoond wordt.
   ========================================================= */

const App = {
  defaultRoute: "overzicht",

  init() {
    Store.load();
    App.bindSidebar();
    App.updateChrome();

    window.addEventListener("hashchange", () => App.render(true));
    // Na elke wijziging in de gegevens: huidige pagina opnieuw tekenen
    Store.onChange(() => {
      App.updateChrome();
      App.render(false);
    });

    document.querySelectorAll("[data-action='quick-add']").forEach((button) =>
      button.addEventListener("click", () => {
        App.closeSidebar();
        TransactionForm.open();
      })
    );

    App.render(true);
  },

  currentRoute() {
    const route = window.location.hash.replace("#", "");
    return Pages[route] ? route : App.defaultRoute;
  },

  // isNavigation = true bij paginawissel (dan scrollen we naar boven en animeren we)
  render(isNavigation) {
    const route = App.currentRoute();
    const page = Pages[route];
    const main = document.getElementById("main");
    const scroll = window.scrollY;

    document.getElementById("topbarTitle").textContent = page.title;
    document.title = `${page.title} — Moniva`;
    document.querySelectorAll("[data-route]").forEach((link) => {
      const active = link.dataset.route === route;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    try {
      main.innerHTML = "";
      const wrapper = document.createElement("div");
      wrapper.className = isNavigation ? "page-enter" : "no-anim";
      main.appendChild(wrapper);
      page.render(wrapper, isNavigation);
      if (isNavigation) UI.animate(wrapper);
      else App.finishBars(wrapper);
    } catch (error) {
      console.error(error);
      main.innerHTML = UI.emptyState("Oeps", "Deze pagina kon niet geladen worden. Probeer de demogegevens te herstellen via Instellingen.");
    }

    if (isNavigation) {
      window.scrollTo(0, 0);
      App.closeSidebar();
    } else {
      window.scrollTo(0, scroll);
    }
  },

  // Bij een herteken zonder navigatie: balken meteen op juiste breedte, getallen zonder animatie
  finishBars(root) {
    root.querySelectorAll(".progress-mv-bar[data-width]").forEach((bar) => (bar.style.width = bar.dataset.width + "%"));
    root.querySelectorAll("[data-count]").forEach((el) => (el.textContent = Utils.formatEUR(Number(el.dataset.count))));
  },

  updateChrome() {
    const user = Store.data.user;
    const initials = user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
    document.getElementById("userName").textContent = user.name;
    document.getElementById("userAvatar").textContent = initials;
    const today = Utils.todayISO();
    document.getElementById("sidebarDate").textContent = Utils.formatDate(today);
    document.getElementById("topbarDate").textContent = Utils.formatLongDate(today);
  },

  /* ---------- Zijbalk ---------- */

  bindSidebar() {
    const toggle = document.getElementById("menuToggle");
    toggle.addEventListener("click", () => {
      const open = !document.body.classList.contains("sidebar-open");
      document.body.classList.toggle("sidebar-open", open);
      toggle.setAttribute("aria-expanded", open);
    });
    document.getElementById("sidebarBackdrop").addEventListener("click", App.closeSidebar);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") App.closeSidebar();
    });

    // Desktop: inklappen tot enkel iconen (keuze wordt onthouden)
    const collapseBtn = document.getElementById("collapseBtn");
    try {
      if (localStorage.getItem("moniva-sidebar") === "collapsed") document.body.classList.add("sidebar-collapsed");
    } catch (error) { /* opslag niet beschikbaar: geen probleem */ }
    collapseBtn.addEventListener("click", () => {
      const collapsed = document.body.classList.toggle("sidebar-collapsed");
      try {
        localStorage.setItem("moniva-sidebar", collapsed ? "collapsed" : "open");
      } catch (error) { /* negeren */ }
    });
  },

  closeSidebar() {
    document.body.classList.remove("sidebar-open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
  },
};

document.addEventListener("DOMContentLoaded", App.init);
