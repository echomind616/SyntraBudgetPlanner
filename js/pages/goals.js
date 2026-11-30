/* =========================================================
   Pagina: Spaardoelen (CRUD + bijdragen)
   Een bijdrage = overschrijving naar de spaarrekening,
   gekoppeld aan het doel (goalId). Zo daalt het beschikbare
   saldo correct en telt geld nooit dubbel.
   ========================================================= */

const GoalsPage = {
  render(root) {
    const goals = Store.all("goals");
    const totalSaved = Calc.totalSaved();
    const totalTarget = Utils.sum(goals, (g) => g.target);

    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">${goals.length} doel(en) · ${Utils.formatEUR(totalSaved)} van ${Utils.formatEUR(totalTarget)}</div>
          <h2 class="page-title">Spaardoelen</h2>
          <p class="page-sub">Leg geld opzij voor wat belangrijk is en volg je voortgang.</p>
        </div>
        <div><button class="btn btn-primary" data-action="add"><i class="bi bi-plus-lg"></i> Spaardoel toevoegen</button></div>
      </section>
      <div class="row g-3">
        ${goals.length ? goals.map((g, i) => GoalsPage.card(g, i)).join("") : `<div class="col-12"><div class="card-mv">${UI.emptyState("Begin te sparen", "Je hebt nog geen spaardoelen. Maak er één aan, bv. een noodfonds.", '<button class="btn btn-primary" data-action="add">Spaardoel toevoegen</button>')}</div></div>`}
      </div>`;

    root.querySelectorAll("[data-action='add']").forEach((b) => b.addEventListener("click", () => GoalsPage.openForm()));
    root.querySelectorAll("[data-contribute]").forEach((b) => b.addEventListener("click", () => GoalsPage.openContribution(b.dataset.contribute)));
    root.querySelectorAll("[data-history]").forEach((b) => b.addEventListener("click", () => GoalsPage.openHistory(b.dataset.history)));
    root.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => GoalsPage.openForm(Store.get("goals", b.dataset.edit))));
    root.querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", () => GoalsPage.confirmDelete(b.dataset.delete)));
  },

  card(goal, index) {
    const p = Calc.goalProgress(goal);
    const overdue = p.daysLeft < 0 && !p.completed;
    return `
      <div class="col-12 col-md-6 col-xxl-4 reveal" style="--i:${index}">
        <div class="card-mv d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <div class="eyebrow">${p.completed ? "Doel bereikt" : `Streefdatum ${Utils.formatDate(goal.targetDate)}`}</div>
              <h3 class="card-mv-title fs-4 mt-1">${Utils.escapeHtml(goal.name)}</h3>
            </div>
            ${p.completed ? UI.badge("Bereikt", "success") : overdue ? UI.badge("Datum verstreken", "danger") : UI.badge(`${p.daysLeft} dagen`, "")}
          </div>
          ${goal.description ? `<p class="small text-muted-mv mb-0">${Utils.escapeHtml(goal.description)}</p>` : ""}
          <div class="d-flex align-items-baseline gap-2 mt-3">
            <span class="stat-value m-0">${Utils.formatEUR(p.saved)}</span>
            <span class="text-muted-mv small">van ${Utils.formatEUR(goal.target)}</span>
          </div>
          <div class="my-2">${UI.progress(p.percent, p.completed ? "lime" : "")}</div>
          <div class="row small g-2 mb-3">
            <div class="col-4"><div class="text-muted-mv">Voortgang</div><div class="fw-semibold">${Math.round(p.percent)}%</div></div>
            <div class="col-4"><div class="text-muted-mv">Nog nodig</div><div class="fw-semibold tabular">${Utils.formatEUR(p.remaining)}</div></div>
            <div class="col-4"><div class="text-muted-mv">Per maand</div><div class="fw-semibold tabular">${Utils.formatEUR(p.neededPerMonth)}</div></div>
          </div>
          <div class="small text-muted-mv mb-3">Spaarplan: ${Utils.formatEUR(goal.monthlyPlan || 0)}/maand · deze maand gestort: ${Utils.formatEUR(p.contributedThisMonth)}</div>
          <div class="d-flex gap-2 mt-auto flex-wrap">
            <button class="btn btn-primary btn-sm" data-contribute="${goal.id}" ${p.completed ? "disabled" : ""}><i class="bi bi-plus-lg"></i> Bijdrage</button>
            <button class="btn btn-outline-mv btn-sm" data-history="${goal.id}"><i class="bi bi-clock-history"></i> Bijdragen</button>
            <span class="ms-auto">
              <button class="btn-icon" data-edit="${goal.id}" aria-label="Spaardoel bewerken"><i class="bi bi-pencil"></i></button>
              <button class="btn-icon danger" data-delete="${goal.id}" aria-label="Spaardoel verwijderen"><i class="bi bi-trash3"></i></button>
            </span>
          </div>
        </div>
      </div>`;
  },

  openForm(existing = null) {
    const g = existing || { name: "", target: "", targetDate: Utils.addMonths(Utils.todayISO(), 12), monthlyPlan: "", description: "" };
    UI.openForm({
      title: existing ? "Spaardoel bewerken" : "Nieuw spaardoel",
      body: `<div class="row g-3">
        ${UI.field({ name: "name", label: "Naam", value: g.name, attrs: 'maxlength="60" placeholder="bv. Noodfonds"' })}
        ${UI.field({ name: "target", label: "Doelbedrag (€)", type: "number", value: g.target, col: 6, attrs: 'step="0.01" min="0.01"' })}
        ${UI.field({ name: "targetDate", label: "Streefdatum", type: "date", value: g.targetDate, col: 6 })}
        ${UI.field({ name: "monthlyPlan", label: "Gepland spaarbedrag per maand (€)", type: "number", value: g.monthlyPlan, attrs: 'step="0.01" min="0"', help: "Wordt gereserveerd in de berekening 'veilig te besteden'." })}
        ${UI.field({ name: "description", label: "Omschrijving (optioneel)", type: "textarea", value: g.description, attrs: 'maxlength="160"' })}
      </div>`,
      onSubmit(values) {
        const errors = Validate.goal(values, existing?.id);
        if (Object.keys(errors).length) return errors;
        const record = { name: values.name, target: Utils.round2(values.target), targetDate: values.targetDate, monthlyPlan: Utils.round2(values.monthlyPlan || 0), description: values.description || "" };
        if (existing) Store.update("goals", existing.id, record);
        else Store.add("goals", record, "goal");
        UI.toast(existing ? "Spaardoel bijgewerkt." : "Spaardoel toegevoegd.");
      },
    });
  },

  openContribution(goalId) {
    const goal = Store.get("goals", goalId);
    const sources = Store.all("accounts").filter((a) => a.active && a.type !== "spaarrekening");
    if (!sources.length) return UI.toast("Je hebt een actieve betaalrekening of cash nodig om te sparen.", "warning");
    if (!Store.all("accounts").some((a) => a.active && a.type === "spaarrekening")) return UI.toast("Maak eerst een actieve spaarrekening aan.", "warning");
    const p = Calc.goalProgress(goal);

    UI.openForm({
      title: `Bijdrage aan ${goal.name}`,
      submitLabel: "Bijdrage toevoegen",
      body: `<div class="row g-3">
        <div class="col-12"><div class="alert-mv info"><i class="bi bi-info-circle"></i><div>Nog ${Utils.formatEUR(p.remaining)} nodig. De bijdrage wordt overgeschreven naar je spaarrekening.</div></div></div>
        ${UI.field({ name: "amount", label: "Bedrag (€)", type: "number", value: Math.min(goal.monthlyPlan || p.remaining, p.remaining) || "", col: 6, attrs: 'step="0.01" min="0.01"' })}
        ${UI.field({ name: "date", label: "Datum", type: "date", value: Utils.todayISO(), col: 6 })}
        ${UI.field({ name: "accountId", label: "Van rekening", options: sources.map((a) => ({ value: a.id, label: `${a.name} (${Utils.formatEUR(Calc.accountBalance(a.id))})` })), value: sources[0].id })}
      </div>`,
      onSubmit(values) {
        const errors = Validate.contribution(values, goal);
        if (Object.keys(errors).length) return errors;
        FinanceActions.addContribution(goalId, Number(values.amount), values.accountId, values.date);
        const after = Calc.goalProgress(goal);
        UI.toast(after.completed ? `Proficiat! Je spaardoel '${goal.name}' is bereikt.` : `Bijdrage van ${Utils.formatEUR(values.amount)} toegevoegd.`);
      },
    });
  },

  openHistory(goalId) {
    const goal = Store.get("goals", goalId);
    const list = Store.all("transactions").filter((t) => t.goalId === goalId).sort((a, b) => b.date.localeCompare(a.date));
    const rows = list
      .map(
        (t) => `<div class="list-row">
          <div class="list-row-main"><div class="list-row-title tabular">${Utils.formatEUR(t.amount)}</div><div class="list-row-sub">${Utils.formatDate(t.date)} · van ${Utils.escapeHtml(Store.accountName(t.accountId))}</div></div>
          <button type="button" class="btn-icon danger" data-remove-contribution="${t.id}" aria-label="Bijdrage verwijderen"><i class="bi bi-trash3"></i></button>
        </div>`
      )
      .join("");

    UI.openForm({
      title: `Bijdragen — ${goal.name}`,
      submitLabel: "Sluiten",
      body: list.length ? rows : UI.emptyState("Nog leeg", "Er zijn nog geen bijdragen voor dit doel."),
      onReady(form) {
        form.querySelectorAll("[data-remove-contribution]").forEach((button) =>
          button.addEventListener("click", () => {
            const tx = Store.get("transactions", button.dataset.removeContribution);
            // Verwijderen = geld gaat terug naar de bronrekening (overschrijving ongedaan maken)
            Store.remove("transactions", tx.id);
            UI.toast(`Bijdrage van ${Utils.formatEUR(tx.amount)} verwijderd. Het bedrag staat terug op ${Store.accountName(tx.accountId)}.`);
            button.closest(".list-row").remove();
          })
        );
      },
      onSubmit() {},
    });
  },

  confirmDelete(goalId) {
    const goal = Store.get("goals", goalId);
    const saved = Calc.goalSaved(goalId);
    UI.confirm({
      title: "Spaardoel verwijderen?",
      message: `Je verwijdert <strong>${Utils.escapeHtml(goal.name)}</strong>.${saved > 0 ? ` Het gespaarde bedrag (${Utils.formatEUR(saved)}) blijft gewoon op je spaarrekening staan.` : ""}`,
      onConfirm() {
        // Bijdragen blijven bestaan als gewone overschrijving (geld verdwijnt niet)
        Store.data.transactions.forEach((t) => {
          if (t.goalId === goalId) t.goalId = null;
        });
        Store.remove("goals", goalId);
        UI.toast("Spaardoel verwijderd.");
      },
    });
  },
};

Pages.spaardoelen = { title: "Spaardoelen", render: GoalsPage.render };
