/* =========================================================
   Pagina: Overzicht (dashboard)
   Toont enkel cijfers die berekend worden in calculations.js
   ========================================================= */

Pages.overzicht = {
  title: "Overzicht",
  chartRange: "6m",

  render(root) {
    const today = Utils.todayISO();
    const month = Utils.monthKey(today);
    const previousMonth = Utils.shiftMonthKey(month, -1);
    const totals = Calc.monthTotals(month);
    const previous = Calc.monthTotals(previousMonth);

    const balance = Calc.totalBalance();
    const balanceLastMonth = Calc.totalBalance(Utils.monthEnd(previousMonth));
    const safe = Calc.safeToSpend();
    const totalSaved = Calc.totalSaved();
    const totalTarget = Utils.sum(Store.all("goals"), (g) => g.target);
    const firstName = Store.data.user.name.split(" ")[0];

    const alerts = Store.all("budgets")
      .filter((b) => b.month === month)
      .map(Calc.budgetStatus)
      .filter((s) => s.level !== "ok")
      .sort((a, b) => b.percent - a.percent);

    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">${Utils.greeting()}, ${Utils.escapeHtml(firstName)} · ${Utils.monthLabel(month)}</div>
          <h2 class="page-title">Je geld,<br>onder controle.</h2>
          <p class="page-sub">Begrijp je financiën. Plan vooruit. Geef uit met vertrouwen.</p>
        </div>
        <div><button class="btn btn-primary" data-action="add-tx"><i class="bi bi-plus-lg"></i> Transactie toevoegen</button></div>
      </section>

      <div class="row g-3 mb-3">
        <div class="col-12 col-xl-5 reveal" style="--i:0">${Pages.overzicht.safeCard(safe)}</div>
        <div class="col-12 col-xl-7">
          <div class="row g-3 h-100">
            ${Pages.overzicht.statCard(1, "Totaal saldo", "bi-wallet2", balance, UI.trend(Calc.change(balance, balanceLastMonth)), "Alle actieve rekeningen")}
            ${Pages.overzicht.statCard(2, "Inkomsten deze maand", "bi-arrow-down-left", totals.income, UI.trend(Calc.change(totals.income, previous.income)))}
            ${Pages.overzicht.statCard(3, "Uitgaven deze maand", "bi-arrow-up-right", totals.expense, UI.trend(Calc.change(totals.expense, previous.expense), true))}
            ${Pages.overzicht.statCard(
              4,
              "Gespaard voor doelen",
              "bi-piggy-bank",
              totalSaved,
              `${UI.progress(totalTarget ? (totalSaved / totalTarget) * 100 : 0, "lime")}<div class="small text-muted-mv mt-2">${totalTarget ? Math.round((totalSaved / totalTarget) * 100) : 0}% van ${Utils.formatEUR(totalTarget)} · deze maand ${Utils.formatEUR(totals.saved)}</div>`
            )}
          </div>
        </div>
      </div>

      ${alerts.length ? Pages.overzicht.alertStrip(alerts) : ""}

      <div class="row g-3 mb-3">
        <div class="col-12 col-xl-8 reveal" style="--i:5">
          <div class="card-mv">
            <div class="card-mv-header">
              <div>
                <h3 class="card-mv-title">Cashflow</h3>
                <div class="chart-legend mt-2">
                  <span><span class="cat-dot" style="background:#285B42"></span>Inkomsten</span>
                  <span><span class="cat-dot" style="background:#C4E66A"></span>Uitgaven</span>
                  <span><span class="cat-dot" style="background:#19231D"></span>Netto</span>
                </div>
              </div>
              <div class="segmented" role="group" aria-label="Periode grafiek">
                ${["7d", "30d", "6m", "12m"].map((r) => `<button type="button" data-range="${r}" class="${r === this.chartRange ? "active" : ""}" aria-pressed="${r === this.chartRange}">${{ "7d": "7 dagen", "30d": "30 dagen", "6m": "6 maanden", "12m": "12 maanden" }[r]}</button>`).join("")}
              </div>
            </div>
            <div id="cashflowChart"></div>
            <div class="row text-center mt-3 g-2 small" id="cashflowTotals"></div>
          </div>
        </div>
        <div class="col-12 col-xl-4 reveal" style="--i:6">${Pages.overzicht.breakdownCard(month)}</div>
      </div>

      <div class="row g-3">
        <div class="col-12 col-xl-5 reveal" style="--i:7">${Pages.overzicht.upcomingCard(safe)}</div>
        <div class="col-12 col-xl-7 reveal" style="--i:8">${Pages.overzicht.recentCard()}</div>
      </div>`;

    Pages.overzicht.drawChart(root);

    root.querySelector("[data-action='add-tx']").addEventListener("click", () => TransactionForm.open());
    root.querySelectorAll("[data-range]").forEach((button) =>
      button.addEventListener("click", () => {
        Pages.overzicht.chartRange = button.dataset.range;
        root.querySelectorAll("[data-range]").forEach((b) => {
          b.classList.toggle("active", b === button);
          b.setAttribute("aria-pressed", b === button);
        });
        Pages.overzicht.drawChart(root);
      })
    );
    root.querySelectorAll("[data-pay]").forEach((button) =>
      button.addEventListener("click", () => RecurringPage.pay(button.dataset.pay))
    );
  },

  statCard(index, label, icon, value, footer, hint = "") {
    return `
      <div class="col-12 col-sm-6 reveal" style="--i:${index}">
        <div class="card-mv stat-card">
          <div class="stat-label"><span class="stat-icon"><i class="bi ${icon}"></i></span>${label}</div>
          <div class="stat-value" data-count="${value}">${Utils.formatEUR(value)}</div>
          <div>${footer}</div>
          ${hint ? `<div class="small text-muted-mv mt-1">${hint}</div>` : ""}
        </div>
      </div>`;
  },

  safeCard(safe) {
    const toneClass = safe.status === "negative" ? "is-negative" : safe.status === "tight" ? "is-tight" : "";
    const showAmount = safe.status !== "incomplete";
    return `
      <div class="safe-card ${toneClass}">
        <div class="eyebrow">Veilig te besteden</div>
        <div class="safe-amount" ${showAmount ? `data-count="${safe.amount}"` : ""}>${showAmount ? Utils.formatEUR(safe.amount) : "—"}</div>
        <p class="safe-message mb-0">${Utils.escapeHtml(safe.message)}</p>
        <ul class="breakdown-list">
          <li><span>Beschikbaar saldo <small>(betaalrekening + cash)</small></span><span>${Utils.formatEUR(safe.available)}</span></li>
          <li><span>Openstaande vaste lasten <small>(${safe.horizonDays} dagen)</small></span><span>− ${Utils.formatEUR(safe.upcoming)}</span></li>
          <li><span>Nog te sparen deze maand</span><span>− ${Utils.formatEUR(safe.savings)}</span></li>
          <li><span>Resterende budgetreserveringen</span><span>− ${Utils.formatEUR(safe.reservations)}</span></li>
          <li class="total"><span>Veilig te besteden</span><span>${Utils.formatEUR(safe.amount)}</span></li>
        </ul>
      </div>`;
  },

  alertStrip(alerts) {
    const items = alerts
      .slice(0, 3)
      .map((s) => {
        const tone = s.level === "warning" ? "warning" : "danger";
        const icon = s.level === "warning" ? "bi-exclamation-triangle" : "bi-exclamation-octagon";
        return `<div class="alert-mv ${tone} mb-2"><i class="bi ${icon}"></i><div><strong>${Utils.escapeHtml(s.name)}:</strong> ${s.message}</div></div>`;
      })
      .join("");
    return `<div class="mb-3 reveal" style="--i:4">${items}${alerts.length > 3 ? `<a href="#budgetten" class="small">Alle ${alerts.length} budgetwaarschuwingen bekijken →</a>` : ""}</div>`;
  },

  breakdownCard(month) {
    const items = Calc.categoryBreakdown(month);
    const total = Utils.sum(items, (i) => i.amount);
    const rows = items
      .map(
        (item) => `
        <div class="mb-3">
          <div class="d-flex justify-content-between align-items-center mb-1 small">
            <span class="cat-chip"><span class="cat-dot" style="background:${item.color}"></span>${Utils.escapeHtml(item.name)}</span>
            <span class="tabular"><strong>${Utils.formatEUR(item.amount)}</strong> <span class="text-muted-mv">· ${Math.round(item.percent)}%</span></span>
          </div>
          <div class="progress-mv"><div class="progress-mv-bar" style="background:${item.color}" data-width="${item.percent}"></div></div>
        </div>`
      )
      .join("");
    return `
      <div class="card-mv">
        <div class="card-mv-header">
          <h3 class="card-mv-title">Uitgaven per categorie</h3>
          <span class="small text-muted-mv">${Utils.monthLabel(month)}</span>
        </div>
        ${items.length ? `<div class="stat-value mt-0 mb-3">${Utils.formatEUR(total)}</div>${rows}` : UI.emptyState("Nog niets", "Er zijn deze maand nog geen uitgaven.")}
      </div>`;
  },

  upcomingCard(safe) {
    const items = safe.occurrences.slice(0, 6);
    const rows = items
      .map((o) => {
        const status = Calc.recurringStatus({ ...o.payment, nextDueDate: o.date });
        const isNext = o.date === o.payment.nextDueDate;
        return `
          <div class="list-row">
            ${UI.categoryIcon(o.payment.categoryId)}
            <div class="list-row-main">
              <div class="list-row-title">${Utils.escapeHtml(o.payment.name)}</div>
              <div class="list-row-sub">${Utils.formatDate(o.date)} · ${Utils.escapeHtml(Store.categoryName(o.payment.categoryId))}</div>
            </div>
            <div class="text-end">
              <div class="fw-semibold tabular">${Utils.formatEUR(o.amount)}</div>
              ${UI.badge(status.label, status.tone)}
            </div>
            ${isNext ? `<button class="btn-icon" data-pay="${o.payment.id}" title="Markeer als betaald" aria-label="${Utils.escapeHtml(o.payment.name)} markeren als betaald"><i class="bi bi-check2-circle"></i></button>` : `<span style="width:34px"></span>`}
          </div>`;
      })
      .join("");
    return `
      <div class="card-mv">
        <div class="card-mv-header">
          <h3 class="card-mv-title">Komende betalingen</h3>
          <a href="#vaste-lasten" class="small">Alle vaste lasten →</a>
        </div>
        ${items.length ? rows : UI.emptyState("Alles betaald", `Geen openstaande vaste lasten in de komende ${safe.horizonDays} dagen.`)}
      </div>`;
  },

  recentCard() {
    const latest = [...Store.all("transactions")].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
    return `
      <div class="card-mv">
        <div class="card-mv-header">
          <h3 class="card-mv-title">Recente transacties</h3>
          <a href="#transacties" class="small">Alles bekijken →</a>
        </div>
        ${latest.length ? `<div class="table-scroll"><table class="table-mv responsive dash-table"><thead><tr><th>Omschrijving</th><th>Categorie</th><th>Datum</th><th class="col-account">Rekening</th><th class="text-end">Bedrag</th><th>Status</th></tr></thead><tbody>${latest.map((t) => TransactionsPage.row(t, false)).join("")}</tbody></table></div>` : UI.emptyState("Leeg", "Nog geen transacties.")}
      </div>`;
  },

  drawChart(root) {
    const points = Calc.cashflowSeries(Pages.overzicht.chartRange);
    UI.cashflowChart(root.querySelector("#cashflowChart"), points);
    const income = Utils.sum(points, (p) => p.income);
    const expense = Utils.sum(points, (p) => p.expense);
    root.querySelector("#cashflowTotals").innerHTML = `
      <div class="col-4"><div class="text-muted-mv">Inkomsten</div><div class="fw-semibold tabular">${Utils.formatEUR(income)}</div></div>
      <div class="col-4"><div class="text-muted-mv">Uitgaven</div><div class="fw-semibold tabular">${Utils.formatEUR(expense)}</div></div>
      <div class="col-4"><div class="text-muted-mv">Netto</div><div class="fw-semibold tabular ${income - expense >= 0 ? "text-success" : "text-danger"}">${Utils.formatSigned(Utils.round2(income - expense))}</div></div>`;
  },
};
