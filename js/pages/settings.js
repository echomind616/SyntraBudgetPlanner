/* =========================================================
   Pagina's: Instellingen en Profiel
   ========================================================= */

const SettingsPage = {
  render(root) {
    const s = Store.data.settings;
    const d = Store.data;
    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">Voorkeuren</div>
          <h2 class="page-title">Instellingen</h2>
          <p class="page-sub">Pas de businessregels aan en beheer je demogegevens.</p>
        </div>
      </section>

      <div class="row g-3">
        <div class="col-12 col-xl-6 reveal">
          <form class="card-mv" id="settingsForm" novalidate>
            <h3 class="card-mv-title mb-3">Berekeningen</h3>
            <div class="row g-3">
              ${UI.field({ name: "warningThreshold", label: "Budgetwaarschuwing vanaf (%)", type: "number", value: s.warningThreshold, col: 6, attrs: 'min="50" max="99" step="1"', help: "Businessregel 1: standaard 80%." })}
              ${UI.field({ name: "upcomingDays", label: "Vaste lasten reserveren voor (dagen)", type: "number", value: s.upcomingDays, col: 6, attrs: 'min="7" max="90" step="1"', help: "Businessregel 2: horizon voor openstaande betalingen." })}
            </div>
            <button class="btn btn-primary mt-3" type="submit">Instellingen bewaren</button>
          </form>
        </div>

        <div class="col-12 col-xl-6 reveal" style="--i:1">
          <div class="card-mv">
            <h3 class="card-mv-title mb-2">Gegevens</h3>
            <p class="small text-muted-mv">Alle gegevens worden enkel in deze browser bewaard (localStorage). Er is geen koppeling met een server of database.</p>
            <ul class="small mb-3">
              <li>${d.transactions.length} transacties, ${d.budgets.length} budgetten, ${d.goals.length} spaardoelen</li>
              <li>${d.recurring.length} vaste lasten, ${d.categories.length} categorieën, ${d.accounts.length} rekeningen</li>
            </ul>
            <div class="d-flex flex-wrap gap-2">
              <button class="btn btn-outline-mv" data-action="reset"><i class="bi bi-arrow-counterclockwise"></i> Demogegevens herstellen</button>
              <button class="btn btn-outline-mv" data-action="export"><i class="bi bi-filetype-json"></i> Exporteer JSON</button>
              <button class="btn btn-outline-danger" data-action="clear"><i class="bi bi-trash3"></i> Alles wissen</button>
            </div>
          </div>
        </div>
      </div>`;

    root.querySelector("#settingsForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.target;
      const values = Object.fromEntries(new FormData(form).entries());
      UI.clearErrors(form);
      const errors = {};
      const threshold = Number(values.warningThreshold);
      const days = Number(values.upcomingDays);
      if (!Number.isInteger(threshold) || threshold < 50 || threshold > 99) errors.warningThreshold = "Kies een geheel getal tussen 50 en 99.";
      if (!Number.isInteger(days) || days < 7 || days > 90) errors.upcomingDays = "Kies een geheel getal tussen 7 en 90.";
      if (Object.keys(errors).length) return UI.showErrors(form, errors);
      Store.data.settings = { ...s, warningThreshold: threshold, upcomingDays: days };
      Store.save();
      UI.toast("Instellingen bewaard. Alle berekeningen zijn bijgewerkt.");
    });

    root.querySelector("[data-action='reset']").addEventListener("click", () =>
      UI.confirm({
        title: "Demogegevens herstellen?",
        message: "Al je wijzigingen worden vervangen door de originele fictieve testgegevens.",
        confirmLabel: "Herstellen",
        onConfirm() {
          Store.resetDemo();
          UI.toast("Demogegevens hersteld.");
        },
      })
    );
    root.querySelector("[data-action='clear']").addEventListener("click", () =>
      UI.confirm({
        title: "Alle gegevens wissen?",
        message: "Alle rekeningen, categorieën, transacties, budgetten, spaardoelen en vaste lasten worden gewist. Handig om lege toestanden te testen. Je kan nadien de demogegevens herstellen.",
        confirmLabel: "Alles wissen",
        onConfirm() {
          Store.clearAll();
          UI.toast("Alle gegevens zijn gewist.", "warning");
        },
      })
    );
    root.querySelector("[data-action='export']").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(Store.data, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `moniva-export-${Utils.todayISO()}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
      UI.toast("Gegevens geëxporteerd als JSON.");
    });
  },
};

const ProfilePage = {
  render(root) {
    const user = Store.data.user;
    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">Gesimuleerde gebruiker</div>
          <h2 class="page-title">Profiel</h2>
          <p class="page-sub">Er is geen echte login. Dit profiel is fictief en enkel lokaal bewaard.</p>
        </div>
      </section>
      <div class="row g-3">
        <div class="col-12 col-xl-6 reveal">
          <form class="card-mv" id="profileForm" novalidate>
            <div class="d-flex align-items-center gap-3 mb-4">
              <span class="avatar" style="width:56px;height:56px;font-size:1.2rem">${Utils.escapeHtml(user.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase())}</span>
              <div><div class="fw-semibold fs-5">${Utils.escapeHtml(user.name)}</div><div class="small text-muted-mv">Lid sinds ${Utils.formatDate(user.createdAt)}</div></div>
            </div>
            <div class="row g-3">
              ${UI.field({ name: "name", label: "Naam", value: user.name, col: 6, attrs: 'maxlength="60"' })}
              ${UI.field({ name: "email", label: "E-mailadres", type: "email", value: user.email, col: 6 })}
            </div>
            <button class="btn btn-primary mt-3" type="submit">Profiel bewaren</button>
          </form>
        </div>
        <div class="col-12 col-xl-6 reveal" style="--i:1">
          <div class="card-mv">
            <h3 class="card-mv-title mb-2">Over beveiliging</h3>
            <div class="alert-mv info"><i class="bi bi-shield-exclamation"></i><div>Moniva gebruikt geen echte authenticatie. Gesimuleerde toegang is geen beveiliging: deel geen echte bankgegevens in deze demo.</div></div>
          </div>
        </div>
      </div>`;

    root.querySelector("#profileForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.target;
      const values = Object.fromEntries(new FormData(form).entries());
      values.name = values.name.trim();
      values.email = values.email.trim();
      UI.clearErrors(form);
      const errors = Validate.profile(values);
      if (Object.keys(errors).length) return UI.showErrors(form, errors);
      Object.assign(Store.data.user, values);
      Store.save();
      UI.toast("Je profiel is bewaard.");
    });
  },
};

Pages.instellingen = { title: "Instellingen", render: SettingsPage.render };
Pages.profiel = { title: "Profiel", render: ProfilePage.render };
