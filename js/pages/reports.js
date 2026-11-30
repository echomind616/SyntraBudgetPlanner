/* =========================================================
   Pagina: Rapporten (analyses over een gekozen periode)
   ========================================================= */

const ReportsPage = {
  from: null,
  to: null,

  render(root) {
    const self = ReportsPage;
    const current = Utils.currentMonthKey();
    self.to = self.to || current;
    self.from = self.from || Utils.shiftMonthKey(current, -5);

    const monthOptions = [];
    for (let i = -23; i <= 0; i++) monthOptions.push(Utils.shiftMonthKey(current, i));
    const opts = (value) => monthOptions.map((m) => `<option value="${m}" ${m === value ? "selected" : ""}>${Utils.monthLabel(m)}</option>`).join("");

    const invalidRange = self.from > self.to;
    const rows = invalidRange ? [] : Calc.monthlyReport(self.from, self.to);
    const income = Utils.sum(rows, (r) => r.income);
    const expense = Utils.sum(rows, (r) => r.expense);
    const net = Utils.round2(income - expense);
    const savingsRate = income > 0 ? (net / income) * 100 : 0;
    const categories = invalidRange ? [] : Calc.categoryBreakdown(self.from, self.to);
    const budgets = Store.all("budgets").filter((b) => b.month >= self.from && b.month <= self.to).map(Calc.budgetStatus);
    const withinBudget = budgets.filter((s) => s.spent <= s.limit).length;

    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">${invalidRange ? "Ongeldige periode" : `${Utils.monthLabel(self.from)} – ${Utils.monthLabel(self.to)}`}</div>
          <h2 class="page-title">Rapporten</h2>
          <p class="page-sub">Inkomsten, uitgaven, spaarquote en budgetprestaties, berekend uit je eigen gegevens.</p>
        </div>
        <div><button class="btn btn-outline-mv" data-action="export" ${invalidRange ? "disabled" : ""}><i class="bi bi-download"></i> Exporteer CSV</button></div>
      </section>

      <div class="row g-3 mb-3">
        <div class="col-6 col-md-3"><label class="form-label" for="reportFrom">Van</label><select class="form-select" id="reportFrom">${opts(self.from)}</select></div>
        <div class="col-6 col-md-3"><label class="form-label" for="reportTo">Tot en met</label><select class="form-select" id="reportTo">${opts(self.to)}</select></div>
      </div>

      ${invalidRange ? `<div class="alert-mv danger"><i class="bi bi-exclamation-octagon"></i><div>De startmaand moet vóór of gelijk aan de eindmaand liggen.</div></div>` : `
      <div class="row g-3 mb-3">
        ${[["Inkomsten", income, "bi-arrow-down-left"], ["Uitgaven", expense, "bi-arrow-up-right"], ["Netto gespaard", net, "bi-graph-up"]]
          .map(([label, value, icon], i) => `<div class="col-12 col-sm-6 col-lg-3 reveal" style="--i:${i}"><div class="card-mv stat-card"><div class="stat-label"><span class="stat-icon"><i class="bi ${icon}"></i></span>${label}</div><div class="stat-value" data-count="${value}">${Utils.formatEUR(value)}</div></div></div>`)
          .join("")}
        <div class="col-12 col-sm-6 col-lg-3 reveal" style="--i:3"><div class="card-mv stat-card"><div class="stat-label"><span class="stat-icon"><i class="bi bi-percent"></i></span>Spaarquote</div><div class="stat-value">${savingsRate.toFixed(1).replace(".", ",")}%</div><div class="small text-muted-mv">netto ÷ inkomsten</div></div></div>
      </div>

      <div class="card-mv mb-3 reveal" style="--i:4">
        <h3 class="card-mv-title mb-3">Maand per maand</h3>
        <div class="table-responsive">
          <table class="table-mv">
            <thead><tr><th>Maand</th><th class="text-end">Inkomsten</th><th class="text-end">Uitgaven</th><th class="text-end">Netto</th><th class="text-end">Spaarquote</th><th class="text-end">Uitgaven t.o.v. vorige</th></tr></thead>
            <tbody>${rows
              .map(
                (r) => `<tr>
                  <td class="text-capitalize">${Utils.monthLabel(r.month)}</td>
                  <td class="text-end tabular">${Utils.formatEUR(r.income)}</td>
                  <td class="text-end tabular">${Utils.formatEUR(r.expense)}</td>
                  <td class="text-end tabular fw-semibold ${r.net < 0 ? "text-danger" : "text-success"}">${Utils.formatSigned(r.net)}</td>
                  <td class="text-end tabular">${r.income ? r.savingsRate.toFixed(1).replace(".", ",") + "%" : "—"}</td>
                  <td class="text-end tabular ${r.expenseChange > 0 ? "text-danger" : "text-success"}">${r.expenseChange === null ? "—" : (r.expenseChange > 0 ? "+" : "") + r.expenseChange.toFixed(1).replace(".", ",") + "%"}</td>
                </tr>`
              )
              .join("")}</tbody>
          </table>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-12 col-xl-6 reveal" style="--i:5">
          <div class="card-mv">
            <h3 class="card-mv-title mb-3">Uitgaven per categorie</h3>
            ${categories.length ? categories.map((c) => `
              <div class="mb-3">
                <div class="d-flex justify-content-between small mb-1"><span class="cat-chip"><span class="cat-dot" style="background:${c.color}"></span>${Utils.escapeHtml(c.name)}</span><span class="tabular"><strong>${Utils.formatEUR(c.amount)}</strong> · ${Math.round(c.percent)}%</span></div>
                <div class="progress-mv"><div class="progress-mv-bar" style="background:${c.color}" data-width="${c.percent}"></div></div>
              </div>`).join("") : UI.emptyState("Geen uitgaven", "Er zijn geen uitgaven in deze periode.")}
          </div>
        </div>
        <div class="col-12 col-xl-6 reveal" style="--i:6">
          <div class="card-mv">
            <div class="card-mv-header">
              <h3 class="card-mv-title">Budgetprestaties</h3>
              ${budgets.length ? `<span class="small text-muted-mv">${withinBudget} van ${budgets.length} binnen budget</span>` : ""}
            </div>
            ${budgets.length ? `<div class="table-responsive"><table class="table-mv">
              <thead><tr><th>Maand</th><th>Categorie</th><th class="text-end">Budget</th><th class="text-end">Uitgegeven</th><th class="text-end">%</th></tr></thead>
              <tbody>${budgets
                .sort((a, b) => b.budget.month.localeCompare(a.budget.month) || b.percent - a.percent)
                .map((s) => `<tr><td class="small text-capitalize">${Utils.monthLabel(s.budget.month, true)}</td><td>${UI.categoryChip(s.budget.categoryId)}</td><td class="text-end tabular">${Utils.formatEUR(s.limit)}</td><td class="text-end tabular">${Utils.formatEUR(s.spent)}</td><td class="text-end">${UI.badge(Math.round(s.percent) + "%", s.level)}</td></tr>`)
                .join("")}</tbody></table></div>` : UI.emptyState("Geen budgetten", "Er zijn geen budgetten in deze periode.")}
          </div>
        </div>
      </div>`}`;

    root.querySelector("#reportFrom").addEventListener("change", (e) => {
      self.from = e.target.value;
      App.render(false);
    });
    root.querySelector("#reportTo").addEventListener("change", (e) => {
      self.to = e.target.value;
      App.render(false);
    });
    root.querySelector("[data-action='export']").addEventListener("click", () => {
      const csvRows = rows.map((r) => [r.month, r.income, r.expense, r.net, r.income ? r.savingsRate.toFixed(1) : ""].map((v) => String(v).replace(".", ",")));
      UI.downloadCSV(`moniva-rapport-${self.from}-${self.to}.csv`, [["Maand", "Inkomsten", "Uitgaven", "Netto", "Spaarquote %"], ...csvRows]);
      UI.toast("Rapport geëxporteerd als CSV.");
    });
  },
};

Pages.rapporten = { title: "Rapporten", render: ReportsPage.render };
