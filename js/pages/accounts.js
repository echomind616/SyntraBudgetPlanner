/* =========================================================
   Pagina: Rekeningen
   Saldo wordt altijd berekend (beginsaldo + transacties),
   nooit handmatig ingevuld -> geen tegenstrijdige cijfers.
   ========================================================= */

const ACCOUNT_TYPES = [
  { value: "betaalrekening", label: "Betaalrekening", icon: "bi-credit-card" },
  { value: "spaarrekening", label: "Spaarrekening", icon: "bi-piggy-bank" },
  { value: "cash", label: "Cash", icon: "bi-cash-coin" },
];

const AccountsPage = {
  usage(accountId) {
    const d = Store.data;
    return d.transactions.filter((t) => t.accountId === accountId || t.toAccountId === accountId).length + d.recurring.filter((r) => r.accountId === accountId).length;
  },

  render(root) {
    const accounts = Store.all("accounts");
    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">Totaal ${Utils.formatEUR(Calc.totalBalance())} · beschikbaar ${Utils.formatEUR(Calc.availableBalance())}</div>
          <h2 class="page-title">Rekeningen</h2>
          <p class="page-sub">Saldi worden automatisch berekend uit het beginsaldo en alle transacties tot vandaag. Valuta: EUR.</p>
        </div>
        <div><button class="btn btn-primary" data-action="add"><i class="bi bi-plus-lg"></i> Rekening toevoegen</button></div>
      </section>
      <div class="row g-3">
        ${accounts.length ? accounts.map(AccountsPage.card).join("") : `<div class="col-12"><div class="card-mv">${UI.emptyState("Geen rekeningen", "Voeg een rekening toe om te beginnen.", '<button class="btn btn-primary" data-action="add">Rekening toevoegen</button>')}</div></div>`}
      </div>`;

    root.querySelectorAll("[data-action='add']").forEach((b) => b.addEventListener("click", () => AccountsPage.openForm()));
    root.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => AccountsPage.openForm(Store.get("accounts", b.dataset.edit))));
    root.querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", () => AccountsPage.remove(b.dataset.delete)));
    root.querySelectorAll("[data-show]").forEach((b) =>
      b.addEventListener("click", () => {
        Object.assign(TransactionsPage.filters, { search: "", type: "", categoryId: "", month: "", accountId: b.dataset.show });
        window.location.hash = "#transacties";
      })
    );
  },

  card(account, index) {
    const type = ACCOUNT_TYPES.find((t) => t.value === account.type);
    const balance = Calc.accountBalance(account.id);
    const count = Store.all("transactions").filter((t) => t.accountId === account.id || t.toAccountId === account.id).length;
    return `
      <div class="col-12 col-md-6 col-xl-4 reveal" style="--i:${index}">
        <div class="card-mv ${account.active ? "" : "opacity-75"}">
          <div class="d-flex align-items-center gap-3">
            <span class="stat-icon fs-5" style="width:44px;height:44px"><i class="bi ${type?.icon || "bi-wallet2"}"></i></span>
            <div class="flex-grow-1">
              <div class="fw-semibold">${Utils.escapeHtml(account.name)}</div>
              <div class="small text-muted-mv">${type?.label || account.type} · ${account.currency}</div>
            </div>
            ${UI.badge(account.active ? "Actief" : "Inactief", account.active ? "success" : "")}
          </div>
          <div class="stat-value ${balance < 0 ? "text-danger" : ""}" data-count="${balance}">${Utils.formatEUR(balance)}</div>
          <div class="small text-muted-mv mb-3">Beginsaldo ${Utils.formatEUR(account.initialBalance)} · ${count} transactie(s)</div>
          <div class="d-flex gap-2 align-items-center">
            <button class="btn btn-outline-mv btn-sm" data-show="${account.id}">Transacties</button>
            <span class="ms-auto">
              <button class="btn-icon" data-edit="${account.id}" aria-label="Rekening bewerken"><i class="bi bi-pencil"></i></button>
              <button class="btn-icon danger" data-delete="${account.id}" aria-label="Rekening verwijderen"><i class="bi bi-trash3"></i></button>
            </span>
          </div>
        </div>
      </div>`;
  },

  openForm(existing = null) {
    const a = existing || { name: "", type: "betaalrekening", initialBalance: 0, currency: "EUR", active: true };
    UI.openForm({
      title: existing ? "Rekening bewerken" : "Nieuwe rekening",
      body: `<div class="row g-3">
        ${UI.field({ name: "name", label: "Naam", value: a.name, attrs: 'maxlength="40" placeholder="bv. Zichtrekening"' })}
        ${UI.field({ name: "type", label: "Type", options: ACCOUNT_TYPES, value: a.type, col: 6 })}
        ${UI.field({ name: "initialBalance", label: "Beginsaldo (€)", type: "number", value: a.initialBalance, col: 6, attrs: 'step="0.01" min="0"' })}
        ${UI.field({ name: "currency", label: "Valuta", options: [{ value: "EUR", label: "EUR — euro" }], value: "EUR", col: 6, help: "In deze versie wordt enkel EUR ondersteund." })}
        ${UI.field({ name: "active", label: "Status", options: [{ value: "true", label: "Actief" }, { value: "false", label: "Inactief" }], value: String(a.active), col: 6 })}
      </div>`,
      onSubmit(values) {
        const errors = Validate.account(values, existing?.id);
        if (Object.keys(errors).length) return errors;
        const record = { name: values.name, type: values.type, initialBalance: Utils.round2(values.initialBalance), currency: "EUR", active: values.active === "true" };
        if (existing) Store.update("accounts", existing.id, record);
        else Store.add("accounts", record, "acc");
        UI.toast(existing ? "Je wijzigingen zijn bewaard." : "Rekening toegevoegd.");
      },
    });
  },

  remove(id) {
    const account = Store.get("accounts", id);
    const usage = AccountsPage.usage(id);
    if (usage > 0) {
      // Verwijderen zou transacties 'wees' maken -> in plaats daarvan deactiveren
      return UI.confirm({
        title: "Rekening is nog in gebruik",
        message: `<strong>${Utils.escapeHtml(account.name)}</strong> wordt nog gebruikt door ${usage} transactie(s) of vaste last(en) en kan daarom niet verwijderd worden. Wil je de rekening op inactief zetten?`,
        confirmLabel: "Op inactief zetten",
        danger: false,
        onConfirm() {
          Store.update("accounts", id, { active: false });
          UI.toast(`${account.name} staat nu op inactief.`);
        },
      });
    }
    UI.confirm({
      title: "Rekening verwijderen?",
      message: `Je verwijdert <strong>${Utils.escapeHtml(account.name)}</strong>.`,
      onConfirm() {
        Store.remove("accounts", id);
        UI.toast("Rekening verwijderd.");
      },
    });
  },
};

Pages.rekeningen = { title: "Rekeningen", render: AccountsPage.render };
