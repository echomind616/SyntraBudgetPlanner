/* =========================================================
   Pagina: Vaste lasten (CRUD, zoeken, filteren, betalen)
   Een vaste last wordt pas van het saldo afgetrokken als je
   ze als betaald markeert (FinanceActions.payRecurring).
   ========================================================= */

const FREQUENCIES = ["wekelijks", "maandelijks", "driemaandelijks", "jaarlijks"];

const RecurringPage = {
  filters: { search: "", status: "" },

  // Maandelijkse kost, om vaste lasten met verschillende frequentie te vergelijken
  monthlyCost(p) {
    if (p.frequency === "wekelijks") return Utils.round2((p.amount * 52) / 12);
    return Utils.round2(p.amount / Calc.frequencyInMonths(p.frequency));
  },

  render(root) {
    const f = RecurringPage.filters;
    const all = Store.all("recurring");
    const active = all.filter((p) => p.active);
    const monthlyTotal = Utils.sum(active, RecurringPage.monthlyCost);
    const safe = Calc.safeToSpend();

    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">${active.length} actief · ± ${Utils.formatEUR(monthlyTotal)} per maand</div>
          <h2 class="page-title">Vaste lasten</h2>
          <p class="page-sub">Huur, abonnementen en verzekeringen. Openstaande betalingen worden gereserveerd in 'veilig te besteden'.</p>
        </div>
        <div><button class="btn btn-primary" data-action="add"><i class="bi bi-plus-lg"></i> Vaste last toevoegen</button></div>
      </section>

      <div class="row g-3 mb-3">
        <div class="col-12 col-md-4"><div class="card-mv"><div class="small text-muted-mv">Openstaand (${safe.horizonDays} dagen)</div><div class="stat-value mb-0" data-count="${safe.upcoming}">${Utils.formatEUR(safe.upcoming)}</div></div></div>
        <div class="col-12 col-md-4"><div class="card-mv"><div class="small text-muted-mv">Gemiddeld per maand</div><div class="stat-value mb-0" data-count="${monthlyTotal}">${Utils.formatEUR(monthlyTotal)}</div></div></div>
        <div class="col-12 col-md-4"><div class="card-mv"><div class="small text-muted-mv">Te laat</div><div class="stat-value mb-0">${all.filter((p) => Calc.recurringStatus(p).label === "Te laat").length}</div></div></div>
      </div>

      <div class="card-mv">
        <div class="row g-2 mb-3">
          <div class="col-12 col-md-8"><div class="search-input"><i class="bi bi-search"></i><input type="search" class="form-control" placeholder="Zoek een vaste last…" value="${Utils.escapeHtml(f.search)}" data-filter="search" aria-label="Zoeken"></div></div>
          <div class="col-12 col-md-4">
            <select class="form-select" data-filter="status" aria-label="Status">
              ${[["", "Alle statussen"], ["actief", "Actief"], ["inactief", "Inactief"], ["telaat", "Te laat"], ["binnenkort", "Binnenkort"]].map(([v, l]) => `<option value="${v}" ${v === f.status ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </div>
        </div>
        <div id="recurringTable"></div>
      </div>`;

    const draw = () => {
      const search = f.search.toLowerCase();
      const list = all
        .filter((p) => {
          const status = Calc.recurringStatus(p).label;
          if (f.status === "actief" && !p.active) return false;
          if (f.status === "inactief" && p.active) return false;
          if (f.status === "telaat" && status !== "Te laat") return false;
          if (f.status === "binnenkort" && status !== "Binnenkort") return false;
          return !search || `${p.name} ${Store.categoryName(p.categoryId)}`.toLowerCase().includes(search);
        })
        .sort((a, b) => Number(b.active) - Number(a.active) || a.nextDueDate.localeCompare(b.nextDueDate));

      root.querySelector("#recurringTable").innerHTML = list.length
        ? `<div class="table-scroll"><table class="table-mv responsive">
            <thead><tr><th>Naam</th><th>Categorie</th><th>Volgende vervaldag</th><th>Frequentie</th><th class="text-end">Bedrag</th><th>Status</th><th><span class="visually-hidden">Acties</span></th></tr></thead>
            <tbody>${list.map(RecurringPage.row).join("")}</tbody></table></div>`
        : UI.emptyState("Niets gevonden", "Geen vaste lasten die aan je zoekopdracht voldoen.");

      root.querySelectorAll("[data-pay]").forEach((b) => b.addEventListener("click", () => RecurringPage.pay(b.dataset.pay)));
      root.querySelectorAll("[data-toggle]").forEach((b) => b.addEventListener("click", () => RecurringPage.toggle(b.dataset.toggle)));
      root.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => RecurringPage.openForm(Store.get("recurring", b.dataset.edit))));
      root.querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", () => RecurringPage.confirmDelete(b.dataset.delete)));
    };

    root.querySelectorAll("[data-filter]").forEach((input) =>
      input.addEventListener(input.tagName === "INPUT" ? "input" : "change", () => {
        f[input.dataset.filter] = input.value;
        draw();
      })
    );
    root.querySelector("[data-action='add']").addEventListener("click", () => RecurringPage.openForm());
    draw();
  },

  row(p) {
    const status = Calc.recurringStatus(p);
    return `
      <tr class="${p.active ? "" : "opacity-50"}">
        <td class="cell-main"><div class="d-flex align-items-center gap-2"><span class="d-none d-md-inline">${UI.categoryIcon(p.categoryId)}</span><div><div class="fw-medium">${Utils.escapeHtml(p.name)}</div><div class="small text-muted-mv d-none d-md-block">${Utils.escapeHtml(Store.accountName(p.accountId))}</div></div></div></td>
        <td data-hide-mobile>${UI.categoryChip(p.categoryId)}</td>
        <td class="cell-meta tabular">${Utils.formatDate(p.nextDueDate)}<span class="d-md-none"> · ${p.frequency} · ${status.label}</span></td>
        <td data-hide-mobile class="text-capitalize">${p.frequency}</td>
        <td class="cell-amount text-end tabular fw-semibold">${Utils.formatEUR(p.amount)}</td>
        <td data-hide-mobile>${UI.badge(status.label, status.tone)}</td>
        <td class="cell-actions text-end text-nowrap">
          ${p.active ? `<button class="btn btn-sm btn-outline-mv" data-pay="${p.id}"><i class="bi bi-check2"></i> Betaald</button>` : ""}
          <button class="btn-icon" data-toggle="${p.id}" aria-label="${p.active ? "Deactiveren" : "Activeren"}" title="${p.active ? "Deactiveren" : "Activeren"}"><i class="bi ${p.active ? "bi-pause-circle" : "bi-play-circle"}"></i></button>
          <button class="btn-icon" data-edit="${p.id}" aria-label="Bewerken"><i class="bi bi-pencil"></i></button>
          <button class="btn-icon danger" data-delete="${p.id}" aria-label="Verwijderen"><i class="bi bi-trash3"></i></button>
        </td>
      </tr>`;
  },

  pay(id) {
    const p = Store.get("recurring", id);
    UI.confirm({
      title: "Markeren als betaald?",
      message: `<strong>${Utils.escapeHtml(p.name)}</strong> (${Utils.formatEUR(p.amount)}) wordt vandaag als uitgave geboekt op ${Utils.escapeHtml(Store.accountName(p.accountId))}. De volgende vervaldag wordt ${Utils.formatDate(Calc.nextDate(p.nextDueDate, p.frequency))}.`,
      confirmLabel: "Betaald",
      danger: false,
      onConfirm() {
        FinanceActions.payRecurring(id);
        UI.toast(`${p.name} is betaald. 'Veilig te besteden' is herberekend.`);
        const alert = Calc.budgetAlertFor(p.categoryId, Utils.todayISO());
        if (alert) UI.toast(`${alert.name}: ${alert.message}`, alert.level === "warning" ? "warning" : "danger");
      },
    });
  },

  toggle(id) {
    const p = Store.get("recurring", id);
    Store.update("recurring", id, { active: !p.active });
    UI.toast(p.active ? `${p.name} is geactiveerd.` : `${p.name} is gepauzeerd en telt niet meer mee.`);
  },

  openForm(existing = null) {
    const expenseCategories = Store.all("categories").filter((c) => c.type === "uitgave");
    const accounts = Store.all("accounts").filter((a) => a.active || a.id === existing?.accountId);
    if (!expenseCategories.length || !accounts.length) return UI.toast("Je hebt minstens één uitgavencategorie en één rekening nodig.", "warning");
    const today = Utils.todayISO();
    const p = existing || { name: "", amount: "", categoryId: "", accountId: accounts[0].id, frequency: "maandelijks", startDate: today, nextDueDate: today, active: true };

    UI.openForm({
      title: existing ? "Vaste last bewerken" : "Nieuwe vaste last",
      body: `<div class="row g-3">
        ${UI.field({ name: "name", label: "Naam", value: p.name, attrs: 'maxlength="60" placeholder="bv. Huur"' })}
        ${UI.field({ name: "amount", label: "Bedrag (€)", type: "number", value: p.amount, col: 6, attrs: 'step="0.01" min="0.01"' })}
        ${UI.field({ name: "frequency", label: "Frequentie", options: FREQUENCIES.map((x) => ({ value: x, label: x })), value: p.frequency, col: 6 })}
        ${UI.field({ name: "categoryId", label: "Categorie", options: UI.options(expenseCategories, "Kies een categorie"), value: p.categoryId, col: 6 })}
        ${UI.field({ name: "accountId", label: "Rekening", options: UI.options(accounts, "Kies een rekening"), value: p.accountId, col: 6 })}
        ${UI.field({ name: "startDate", label: "Startdatum", type: "date", value: p.startDate, col: 6 })}
        ${UI.field({ name: "nextDueDate", label: "Volgende vervaldag", type: "date", value: p.nextDueDate, col: 6 })}
        ${UI.field({ name: "active", label: "Status", options: [{ value: "true", label: "Actief" }, { value: "false", label: "Inactief" }], value: String(p.active) })}
      </div>`,
      onSubmit(values) {
        const errors = Validate.recurring(values);
        if (Object.keys(errors).length) return errors;
        const duplicate = Store.all("recurring").find((r) => r.name.toLowerCase() === values.name.toLowerCase() && r.id !== existing?.id);
        if (duplicate) return { name: "Er bestaat al een vaste last met deze naam." };
        const record = { name: values.name, amount: Utils.round2(values.amount), categoryId: values.categoryId, accountId: values.accountId, frequency: values.frequency, startDate: values.startDate, nextDueDate: values.nextDueDate, active: values.active === "true" };
        if (existing) Store.update("recurring", existing.id, record);
        else Store.add("recurring", record, "rec");
        UI.toast(existing ? "Vaste last bijgewerkt." : "Vaste last toegevoegd.");
      },
    });
  },

  confirmDelete(id) {
    const p = Store.get("recurring", id);
    UI.confirm({
      title: "Vaste last verwijderen?",
      message: `Je verwijdert <strong>${Utils.escapeHtml(p.name)}</strong>. Reeds betaalde transacties blijven bewaard.`,
      onConfirm() {
        Store.data.transactions.forEach((t) => {
          if (t.recurringId === id) t.recurringId = null;
        });
        Store.remove("recurring", id);
        UI.toast("Vaste last verwijderd.");
      },
    });
  },
};

Pages["vaste-lasten"] = { title: "Vaste lasten", render: RecurringPage.render };
