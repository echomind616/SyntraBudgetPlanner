/* =========================================================
   Pagina: Transacties (CRUD + zoeken, filteren, sorteren)
   ========================================================= */

const PAYMENT_METHODS = ["bankkaart", "overschrijving", "domiciliëring", "cash", "kredietkaart"];

/* ---------- Formulier (ook gebruikt door "snel toevoegen") ---------- */
const TransactionForm = {
  open(existing = null) {
    if (!Store.all("accounts").length) {
      UI.toast("Maak eerst een rekening aan voordat je transacties toevoegt.", "warning");
      window.location.hash = "#rekeningen";
      return;
    }
    const t = existing || { type: "uitgave", description: "", amount: "", categoryId: "", accountId: Store.all("accounts").find((a) => a.active)?.id, toAccountId: "", date: Utils.todayISO(), paymentMethod: "bankkaart", notes: "" };
    const accounts = Store.all("accounts").filter((a) => a.active || a.id === t.accountId || a.id === t.toAccountId);

    const typeSwitch = ["uitgave", "inkomen", "overschrijving"]
      .map((type) => `<input type="radio" name="type" id="type-${type}" value="${type}" ${t.type === type ? "checked" : ""}><label for="type-${type}">${type[0].toUpperCase() + type.slice(1)}</label>`)
      .join("");

    const body = `
      <div class="row g-3">
        <div class="col-12">
          <div class="type-switch" role="radiogroup" aria-label="Type transactie">${typeSwitch}</div>
          <div class="invalid-feedback" data-error-for="type"></div>
        </div>
        ${UI.field({ name: "description", label: "Omschrijving", value: t.description, attrs: 'maxlength="80" placeholder="bv. Supermarkt"' })}
        ${UI.field({ name: "amount", label: "Bedrag (€)", type: "number", value: t.amount, col: 6, attrs: 'step="0.01" min="0.01" inputmode="decimal" placeholder="0,00"' })}
        ${UI.field({ name: "date", label: "Datum", type: "date", value: t.date, col: 6 })}
        <div class="col-12" data-show-for="inkomen uitgave">
          <div class="row g-3">${UI.field({ name: "categoryId", label: "Categorie", options: [], value: t.categoryId })}</div>
        </div>
        ${UI.field({ name: "accountId", label: "Rekening", options: UI.options(accounts, "Kies een rekening"), value: t.accountId, col: 6 })}
        <div class="col-12 col-md-6" data-show-for="overschrijving">
          <div class="row g-3">${UI.field({ name: "toAccountId", label: "Naar rekening", options: UI.options(accounts, "Kies een rekening"), value: t.toAccountId || "" })}</div>
        </div>
        <div class="col-12 col-md-6" data-show-for="inkomen uitgave">
          <div class="row g-3">${UI.field({ name: "paymentMethod", label: "Betaalmethode", options: PAYMENT_METHODS.map((m) => ({ value: m, label: m })), value: t.paymentMethod })}</div>
        </div>
        ${UI.field({ name: "notes", label: "Notitie (optioneel)", type: "textarea", value: t.notes, attrs: 'maxlength="200"' })}
      </div>`;

    UI.openForm({
      title: existing ? "Transactie bewerken" : "Nieuwe transactie",
      body,
      submitLabel: existing ? "Wijzigingen bewaren" : "Toevoegen",
      onReady(form) {
        // Categorieën en zichtbare velden aanpassen aan het gekozen type
        const sync = () => {
          const type = form.querySelector("[name=type]:checked").value;
          const select = form.querySelector("[name=categoryId]");
          const current = select.value || t.categoryId;
          const categories = Store.all("categories").filter((c) => c.type === type);
          select.innerHTML = UI.options(categories, "Kies een categorie")
            .map((o) => `<option value="${o.value}" ${o.value === current ? "selected" : ""}>${Utils.escapeHtml(o.label)}</option>`)
            .join("");
          form.querySelectorAll("[data-show-for]").forEach((el) => el.classList.toggle("d-none", !el.dataset.showFor.split(" ").includes(type)));
        };
        form.querySelectorAll("[name=type]").forEach((radio) => radio.addEventListener("change", sync));
        sync();
      },
      onSubmit(values) {
        const errors = Validate.transaction(values);
        if (Object.keys(errors).length) return errors;

        const isTransfer = values.type === "overschrijving";
        const record = {
          type: values.type,
          description: values.description,
          amount: Utils.round2(values.amount),
          categoryId: isTransfer ? null : values.categoryId,
          accountId: values.accountId,
          toAccountId: isTransfer ? values.toAccountId : null,
          date: values.date,
          paymentMethod: isTransfer ? "overschrijving" : values.paymentMethod,
          notes: values.notes || "",
        };

        if (existing) {
          Store.update("transactions", existing.id, record);
          UI.toast("Je wijzigingen zijn bewaard.");
        } else {
          Store.add("transactions", { ...record, goalId: null, recurringId: null }, "tx");
          UI.toast("Transactie toegevoegd.");
        }

        // Businessregel 1: meteen controleren of het budget in gevaar komt
        if (record.type === "uitgave") {
          const alert = Calc.budgetAlertFor(record.categoryId, record.date);
          if (alert) UI.toast(`${alert.name}: ${alert.message}`, alert.level === "warning" ? "warning" : "danger");
        }
      },
    });
  },
};

/* ---------- Lijstweergave ---------- */
const TransactionsPage = {
  filters: { search: "", type: "", categoryId: "", accountId: "", month: "", sort: "date", direction: "desc" },

  // Eén tabelrij (ook gebruikt op het dashboard)
  row(t, withActions = true) {
    const today = Utils.todayISO();
    const isTransfer = t.type === "overschrijving";
    const amountClass = t.type === "inkomen" ? "amount-in" : isTransfer ? "amount-transfer" : "amount-out";
    const amount = t.type === "inkomen" ? Utils.formatSigned(t.amount) : isTransfer ? Utils.formatEUR(t.amount) : Utils.formatSigned(-t.amount);
    const account = isTransfer ? `${Store.accountName(t.accountId)} → ${Store.accountName(t.toAccountId)}` : Store.accountName(t.accountId);
    const status = t.date > today ? UI.badge("Gepland", "warning") : UI.badge("Voltooid", "success");
    const category = isTransfer ? `<span class="cat-chip text-muted-mv"><i class="bi bi-arrow-left-right"></i>${t.goalId ? "Spaardoel" : "Overschrijving"}</span>` : UI.categoryChip(t.categoryId);

    return `
      <tr>
        <td class="cell-main">
          <div class="d-flex align-items-center gap-2">
            <span class="d-none d-md-inline">${UI.categoryIcon(t.categoryId)}</span>
            <div class="min-w-0">
              <div class="fw-medium text-truncate" style="max-width:260px">${Utils.escapeHtml(t.description)}</div>
              ${t.notes ? `<div class="small text-muted-mv text-truncate" style="max-width:260px">${Utils.escapeHtml(t.notes)}</div>` : ""}
            </div>
          </div>
        </td>
        <td data-hide-mobile>${category}</td>
        <td class="cell-meta tabular">${Utils.formatDate(t.date)}<span class="d-md-none"> · ${Utils.escapeHtml(isTransfer ? "Overschrijving" : Store.categoryName(t.categoryId))}</span></td>
        <td data-hide-mobile class="small col-account">${Utils.escapeHtml(account)}</td>
        <td class="cell-amount text-end tabular ${amountClass}">${amount}</td>
        <td data-hide-mobile>${status}</td>
        ${withActions ? `<td class="cell-actions text-end text-nowrap">
          <button class="btn-icon" data-edit="${t.id}" aria-label="Bewerken"><i class="bi bi-pencil"></i></button>
          <button class="btn-icon danger" data-delete="${t.id}" aria-label="Verwijderen"><i class="bi bi-trash3"></i></button>
        </td>` : ""}
      </tr>`;
  },

  filtered() {
    const f = TransactionsPage.filters;
    const search = f.search.toLowerCase();
    const list = Store.all("transactions").filter((t) => {
      if (f.type && t.type !== f.type) return false;
      if (f.categoryId && t.categoryId !== f.categoryId) return false;
      if (f.accountId && t.accountId !== f.accountId && t.toAccountId !== f.accountId) return false;
      if (f.month && Utils.monthKey(t.date) !== f.month) return false;
      if (search) {
        const haystack = `${t.description} ${t.notes} ${Store.categoryName(t.categoryId)} ${t.amount}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });
    const factor = f.direction === "asc" ? 1 : -1;
    return list.sort((a, b) => (f.sort === "amount" ? (a.amount - b.amount) * factor : a.date.localeCompare(b.date) * factor));
  },

  render(root) {
    const f = TransactionsPage.filters;
    const months = [...new Set(Store.all("transactions").map((t) => Utils.monthKey(t.date)))].sort().reverse();
    const select = (name, options, value) =>
      `<select class="form-select" data-filter="${name}" aria-label="${name}">${options.map((o) => `<option value="${o.value}" ${o.value === value ? "selected" : ""}>${Utils.escapeHtml(o.label)}</option>`).join("")}</select>`;

    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">Inkomsten, uitgaven en overschrijvingen</div>
          <h2 class="page-title">Transacties</h2>
          <p class="page-sub">Zoek, filter en beheer al je bewegingen op één plek.</p>
        </div>
        <div class="d-flex gap-2 flex-wrap">
          <button class="btn btn-outline-mv" data-action="export"><i class="bi bi-download"></i> CSV</button>
          <button class="btn btn-primary" data-action="add"><i class="bi bi-plus-lg"></i> Transactie toevoegen</button>
        </div>
      </section>

      <div class="card-mv">
        <div class="filter-bar">
          <div class="search-input"><i class="bi bi-search"></i><input type="search" class="form-control" placeholder="Zoek op omschrijving, notitie of bedrag…" value="${Utils.escapeHtml(f.search)}" data-filter="search" aria-label="Zoeken"></div>
          ${select("type", [{ value: "", label: "Alle types" }, { value: "inkomen", label: "Inkomen" }, { value: "uitgave", label: "Uitgave" }, { value: "overschrijving", label: "Overschrijving" }], f.type)}
          ${select("categoryId", UI.options(Store.all("categories"), "Alle categorieën"), f.categoryId)}
          ${select("accountId", UI.options(Store.all("accounts"), "Alle rekeningen"), f.accountId)}
          ${select("month", [{ value: "", label: "Alle maanden" }, ...months.map((m) => ({ value: m, label: Utils.monthLabel(m) }))], f.month)}
        </div>
        <div class="d-flex justify-content-between align-items-center small text-muted-mv mb-2 flex-wrap gap-2">
          <span id="resultCount"></span>
          <button class="btn btn-sm btn-outline-mv" data-action="reset-filters"><i class="bi bi-x-lg"></i> Filters wissen</button>
        </div>
        <div id="txTable"></div>
      </div>`;

    const drawTable = () => {
      const list = TransactionsPage.filtered();
      const income = Utils.sum(list.filter((t) => t.type === "inkomen"), (t) => t.amount);
      const expense = Utils.sum(list.filter((t) => t.type === "uitgave"), (t) => t.amount);
      root.querySelector("#resultCount").textContent = `${list.length} transactie(s) · inkomsten ${Utils.formatEUR(income)} · uitgaven ${Utils.formatEUR(expense)}`;
      const arrow = (key) => (f.sort === key ? `<i class="bi bi-arrow-${f.direction === "asc" ? "up" : "down"}"></i>` : `<i class="bi bi-arrow-down-up opacity-50"></i>`);
      root.querySelector("#txTable").innerHTML = list.length
        ? `<div class="table-scroll"><table class="table-mv responsive">
             <thead><tr>
               <th>Omschrijving</th><th>Categorie</th>
               <th class="sortable" data-sort="date" tabindex="0">Datum ${arrow("date")}</th>
               <th>Rekening</th>
               <th class="sortable text-end" data-sort="amount" tabindex="0">Bedrag ${arrow("amount")}</th>
               <th>Status</th><th><span class="visually-hidden">Acties</span></th>
             </tr></thead>
             <tbody>${list.map((t) => TransactionsPage.row(t)).join("")}</tbody>
           </table></div>`
        : UI.emptyState("Geen resultaten", "Er zijn geen transacties die aan je zoekopdracht of filters voldoen.");

      root.querySelectorAll("[data-sort]").forEach((th) => {
        const toggle = () => {
          f.direction = f.sort === th.dataset.sort && f.direction === "desc" ? "asc" : "desc";
          f.sort = th.dataset.sort;
          drawTable();
        };
        th.addEventListener("click", toggle);
        th.addEventListener("keydown", (e) => e.key === "Enter" && toggle());
      });
      root.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => TransactionForm.open(Store.get("transactions", b.dataset.edit))));
      root.querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", () => TransactionsPage.confirmDelete(b.dataset.delete)));
    };

    root.querySelectorAll("[data-filter]").forEach((input) =>
      input.addEventListener(input.tagName === "INPUT" ? "input" : "change", () => {
        f[input.dataset.filter] = input.value;
        drawTable();
      })
    );
    root.querySelector("[data-action='reset-filters']").addEventListener("click", () => {
      Object.assign(f, { search: "", type: "", categoryId: "", accountId: "", month: "" });
      Pages.transacties.render(root);
    });
    root.querySelector("[data-action='add']").addEventListener("click", () => TransactionForm.open());
    root.querySelector("[data-action='export']").addEventListener("click", () => TransactionsPage.exportCSV());
    drawTable();
  },

  confirmDelete(id) {
    const t = Store.get("transactions", id);
    if (!t) return UI.toast("Deze transactie bestaat niet meer.", "danger");
    const extra = t.goalId ? "<br><small>Dit is een spaarbijdrage: het gespaarde bedrag van het doel daalt mee.</small>" : t.recurringId ? "<br><small>Dit was een betaalde vaste last. De volgende vervaldatum wijzigt niet.</small>" : "";
    UI.confirm({
      title: "Transactie verwijderen?",
      message: `Je verwijdert <strong>${Utils.escapeHtml(t.description)}</strong> (${Utils.formatEUR(t.amount)}, ${Utils.formatDate(t.date)}). Dit kan niet ongedaan gemaakt worden.${extra}`,
      onConfirm() {
        Store.remove("transactions", id);
        UI.toast("Transactie verwijderd.");
      },
    });
  },

  exportCSV() {
    const rows = TransactionsPage.filtered().map((t) => [t.date, t.type, t.description, Store.categoryName(t.categoryId), Store.accountName(t.accountId), t.toAccountId ? Store.accountName(t.toAccountId) : "", String(t.amount).replace(".", ","), t.paymentMethod, t.notes]);
    UI.downloadCSV(`moniva-transacties-${Utils.todayISO()}.csv`, [["Datum", "Type", "Omschrijving", "Categorie", "Rekening", "Naar rekening", "Bedrag", "Betaalmethode", "Notitie"], ...rows]);
    UI.toast("Transacties geëxporteerd als CSV.");
  },
};

Pages.transacties = { title: "Transacties", render: TransactionsPage.render };
