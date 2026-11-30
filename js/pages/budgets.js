/* =========================================================
   Pagina: Budgetten (CRUD per maand + businessregel 1)
   ========================================================= */

const BudgetsPage = {
  month: null,
  categoryFilter: "",

  render(root) {
    const self = BudgetsPage;
    self.month = self.month || Utils.currentMonthKey();
    const threshold = Store.data.settings.warningThreshold;

    // Maandkeuze: 6 maanden terug t.e.m. 3 maanden vooruit
    const monthOptions = [];
    for (let i = -6; i <= 3; i++) monthOptions.push(Utils.shiftMonthKey(Utils.currentMonthKey(), i));

    const statuses = Store.all("budgets")
      .filter((b) => b.month === self.month && (!self.categoryFilter || b.categoryId === self.categoryFilter))
      .map(Calc.budgetStatus)
      .sort((a, b) => b.percent - a.percent);

    const totalLimit = Utils.sum(statuses, (s) => s.limit);
    const totalSpent = Utils.sum(statuses, (s) => s.spent);
    const expenseCategories = Store.all("categories").filter((c) => c.type === "uitgave");

    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">Maandelijkse limieten per categorie</div>
          <h2 class="page-title">Budgetten</h2>
          <p class="page-sub">Moniva waarschuwt bij ${threshold}%, bij 100% en wanneer je een budget overschrijdt.</p>
        </div>
        <div><button class="btn btn-primary" data-action="add"><i class="bi bi-plus-lg"></i> Budget toevoegen</button></div>
      </section>

      <div class="row g-3 mb-3">
        <div class="col-12 col-md-4">
          <label class="form-label" for="budgetMonth">Maand</label>
          <select class="form-select" id="budgetMonth">${monthOptions.map((m) => `<option value="${m}" ${m === self.month ? "selected" : ""}>${Utils.monthLabel(m)}</option>`).join("")}</select>
        </div>
        <div class="col-12 col-md-4">
          <label class="form-label" for="budgetCategory">Categorie</label>
          <select class="form-select" id="budgetCategory">${UI.options(expenseCategories, "Alle categorieën").map((o) => `<option value="${o.value}" ${o.value === self.categoryFilter ? "selected" : ""}>${Utils.escapeHtml(o.label)}</option>`).join("")}</select>
        </div>
        <div class="col-12 col-md-4">
          <div class="card-mv py-3">
            <div class="d-flex justify-content-between small mb-2"><span class="text-muted-mv">Totaal gebruikt</span><span class="tabular fw-semibold">${Utils.formatEUR(totalSpent)} / ${Utils.formatEUR(totalLimit)}</span></div>
            ${UI.progress(totalLimit ? (totalSpent / totalLimit) * 100 : 0, totalSpent > totalLimit ? "exceeded" : "")}
          </div>
        </div>
      </div>

      <div class="row g-3" id="budgetGrid">
        ${statuses.length ? statuses.map((s, i) => BudgetsPage.card(s, i)).join("") : `<div class="col-12"><div class="card-mv">${UI.emptyState("Geen budgetten", `Er zijn nog geen budgetten voor ${Utils.monthLabel(self.month)}.`, `<button class="btn btn-primary" data-action="add">Eerste budget toevoegen</button> <button class="btn btn-outline-mv" data-action="copy">Kopieer vorige maand</button>`)}</div></div>`}
      </div>

      ${statuses.length ? `<div class="card-mv mt-3"><h3 class="card-mv-title mb-3">Budget versus werkelijke uitgaven</h3>${BudgetsPage.compareTable(statuses)}</div>` : ""}`;

    root.querySelector("#budgetMonth").addEventListener("change", (e) => {
      self.month = e.target.value;
      App.render(false);
      UI.animate(document.getElementById("main"));
    });
    root.querySelector("#budgetCategory").addEventListener("change", (e) => {
      self.categoryFilter = e.target.value;
      App.render(false);
    });
    root.querySelectorAll("[data-action='add']").forEach((b) => b.addEventListener("click", () => BudgetsPage.openForm()));
    root.querySelector("[data-action='copy']")?.addEventListener("click", () => BudgetsPage.copyPrevious());
    root.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => BudgetsPage.openForm(Store.get("budgets", b.dataset.edit))));
    root.querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", () => BudgetsPage.confirmDelete(b.dataset.delete)));
  },

  card(s, index) {
    const labels = { ok: "Op schema", warning: "Let op", reached: "Bereikt", exceeded: "Overschreden" };
    const category = Store.get("categories", s.budget.categoryId);
    return `
      <div class="col-12 col-md-6 col-xxl-4 reveal" style="--i:${index}">
        <div class="card-mv">
          <div class="d-flex align-items-center gap-3 mb-3">
            ${UI.categoryIcon(s.budget.categoryId)}
            <div class="flex-grow-1 min-w-0">
              <div class="fw-semibold">${Utils.escapeHtml(category?.name || "Onbekend")}</div>
              <div class="small text-muted-mv">Limiet ${Utils.formatEUR(s.limit)}</div>
            </div>
            ${UI.badge(labels[s.level], s.level)}
          </div>
          <div class="d-flex justify-content-between align-items-end mb-2">
            <div>
              <div class="small text-muted-mv">Uitgegeven</div>
              <div class="stat-value m-0 fs-4">${Utils.formatEUR(s.spent)}</div>
            </div>
            <div class="text-end">
              <div class="small text-muted-mv">${s.remaining >= 0 ? "Resterend" : "Te veel"}</div>
              <div class="fw-semibold tabular ${s.remaining < 0 ? "text-danger" : ""}">${Utils.formatEUR(Math.abs(s.remaining))}</div>
            </div>
          </div>
          ${UI.progress(s.percent, s.level === "ok" ? "" : s.level)}
          <div class="d-flex justify-content-between align-items-center mt-2">
            <span class="small ${s.level === "ok" ? "text-muted-mv" : s.level === "warning" ? "text-warning-emphasis" : "text-danger"}">${Math.round(s.percent)}% · ${s.message}</span>
            <span class="text-nowrap">
              <button class="btn-icon" data-edit="${s.budget.id}" aria-label="Budget bewerken"><i class="bi bi-pencil"></i></button>
              <button class="btn-icon danger" data-delete="${s.budget.id}" aria-label="Budget verwijderen"><i class="bi bi-trash3"></i></button>
            </span>
          </div>
        </div>
      </div>`;
  },

  compareTable(statuses) {
    return `<div class="table-scroll"><table class="table-mv">
      <thead><tr><th>Categorie</th><th class="text-end">Budget</th><th class="text-end">Uitgegeven</th><th class="text-end">Verschil</th></tr></thead>
      <tbody>${statuses
        .map(
          (s) => `<tr><td>${UI.categoryChip(s.budget.categoryId)}</td><td class="text-end tabular">${Utils.formatEUR(s.limit)}</td><td class="text-end tabular">${Utils.formatEUR(s.spent)}</td><td class="text-end tabular ${s.remaining < 0 ? "text-danger fw-semibold" : "text-success"}">${Utils.formatSigned(s.remaining)}</td></tr>`
        )
        .join("")}</tbody></table></div>`;
  },

  openForm(existing = null) {
    const expenseCategories = Store.all("categories").filter((c) => c.type === "uitgave");
    if (!expenseCategories.length) return UI.toast("Maak eerst een uitgavencategorie aan.", "warning");
    const b = existing || { categoryId: "", month: BudgetsPage.month || Utils.currentMonthKey(), limit: "" };

    UI.openForm({
      title: existing ? "Budget bewerken" : "Nieuw budget",
      body: `<div class="row g-3">
        ${UI.field({ name: "categoryId", label: "Categorie", options: UI.options(expenseCategories, "Kies een categorie"), value: b.categoryId })}
        ${UI.field({ name: "month", label: "Maand", type: "month", value: b.month, col: 6 })}
        ${UI.field({ name: "limit", label: "Limiet (€)", type: "number", value: b.limit, col: 6, attrs: 'step="0.01" min="0.01" inputmode="decimal"' })}
      </div>`,
      onSubmit(values) {
        const errors = Validate.budget(values, existing?.id);
        if (Object.keys(errors).length) return errors;
        const record = { categoryId: values.categoryId, month: values.month, limit: Utils.round2(values.limit) };
        const saved = existing ? Store.update("budgets", existing.id, record) : Store.add("budgets", record, "bud");
        UI.toast(existing ? "Budget bijgewerkt." : "Budget toegevoegd.");
        const status = Calc.budgetStatus(saved);
        if (status.level !== "ok") UI.toast(`${status.name}: ${status.message}`, status.level === "warning" ? "warning" : "danger");
      },
    });
  },

  copyPrevious() {
    const previous = Utils.shiftMonthKey(BudgetsPage.month, -1);
    const source = Store.all("budgets").filter((b) => b.month === previous);
    if (!source.length) return UI.toast(`Er zijn geen budgetten in ${Utils.monthLabel(previous)} om te kopiëren.`, "warning");
    source.forEach((b) => Store.data.budgets.push({ id: Utils.createId("bud"), categoryId: b.categoryId, month: BudgetsPage.month, limit: b.limit }));
    Store.save();
    UI.toast(`${source.length} budgetten gekopieerd uit ${Utils.monthLabel(previous)}.`);
  },

  confirmDelete(id) {
    const b = Store.get("budgets", id);
    UI.confirm({
      title: "Budget verwijderen?",
      message: `Het budget voor <strong>${Utils.escapeHtml(Store.categoryName(b.categoryId))}</strong> in ${Utils.monthLabel(b.month)} wordt verwijderd. Je transacties blijven bewaard.`,
      onConfirm() {
        Store.remove("budgets", id);
        UI.toast("Budget verwijderd.");
      },
    });
  },
};

Pages.budgetten = { title: "Budgetten", render: BudgetsPage.render };
