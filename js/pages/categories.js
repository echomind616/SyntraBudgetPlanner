/* =========================================================
   Pagina: Categorieën
   Een categorie die nog gebruikt wordt, kan niet zomaar
   verwijderd worden: de gebruiker moet de items eerst naar
   een andere categorie verplaatsen (referentiële integriteit).
   ========================================================= */

const CATEGORY_ICONS = [
  "bi-house-door", "bi-basket", "bi-bicycle", "bi-car-front", "bi-music-note-beamed", "bi-bag", "bi-arrow-repeat",
  "bi-heart-pulse", "bi-briefcase", "bi-stars", "bi-gift", "bi-cup-hot", "bi-mortarboard", "bi-airplane", "bi-phone", "bi-plus-circle", "bi-three-dots",
];

const CategoriesPage = {
  render(root) {
    const column = (type, title) => {
      const list = Store.all("categories").filter((c) => c.type === type);
      return `
        <div class="col-12 col-lg-6 reveal" style="--i:${type === "uitgave" ? 0 : 1}">
          <div class="card-mv">
            <div class="card-mv-header"><h3 class="card-mv-title">${title}</h3><span class="small text-muted-mv">${list.length}</span></div>
            ${list.length ? list.map(CategoriesPage.row).join("") : UI.emptyState("Leeg", "Nog geen categorieën van dit type.")}
          </div>
        </div>`;
    };

    root.innerHTML = `
      <section class="page-head">
        <div>
          <div class="eyebrow">Beheer</div>
          <h2 class="page-title">Categorieën</h2>
          <p class="page-sub">Geef elke categorie een eigen kleur en icoon. Categorieën die in gebruik zijn, verplaats je eerst voor je ze verwijdert.</p>
        </div>
        <div><button class="btn btn-primary" data-action="add"><i class="bi bi-plus-lg"></i> Categorie toevoegen</button></div>
      </section>
      <div class="row g-3">${column("uitgave", "Uitgaven")}${column("inkomen", "Inkomsten")}</div>`;

    root.querySelector("[data-action='add']").addEventListener("click", () => CategoriesPage.openForm());
    root.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => CategoriesPage.openForm(Store.get("categories", b.dataset.edit))));
    root.querySelectorAll("[data-delete]").forEach((b) => b.addEventListener("click", () => CategoriesPage.remove(b.dataset.delete)));
  },

  row(c) {
    const usage = CategoryUsage.count(c.id);
    return `
      <div class="list-row">
        ${UI.categoryIcon(c.id)}
        <div class="list-row-main">
          <div class="list-row-title">${Utils.escapeHtml(c.name)}</div>
          <div class="list-row-sub">${usage ? `${usage} keer in gebruik` : "Niet in gebruik"}</div>
        </div>
        <button class="btn-icon" data-edit="${c.id}" aria-label="${Utils.escapeHtml(c.name)} bewerken"><i class="bi bi-pencil"></i></button>
        <button class="btn-icon danger" data-delete="${c.id}" aria-label="${Utils.escapeHtml(c.name)} verwijderen"><i class="bi bi-trash3"></i></button>
      </div>`;
  },

  openForm(existing = null) {
    const c = existing || { name: "", type: "uitgave", icon: "bi-three-dots", color: "#285B42" };
    const iconPicker = CATEGORY_ICONS.map(
      (icon) => `<input type="radio" class="btn-check" name="icon" id="icon-${icon}" value="${icon}" ${icon === c.icon ? "checked" : ""}>
                 <label class="btn btn-outline-mv btn-icon" for="icon-${icon}" title="${icon.replace("bi-", "")}"><i class="bi ${icon}"></i></label>`
    ).join("");

    UI.openForm({
      title: existing ? "Categorie bewerken" : "Nieuwe categorie",
      body: `<div class="row g-3">
        ${UI.field({ name: "name", label: "Naam", value: c.name, attrs: 'maxlength="40"' })}
        ${UI.field({ name: "type", label: "Type", options: [{ value: "uitgave", label: "Uitgave" }, { value: "inkomen", label: "Inkomen" }], value: c.type, col: 6 })}
        ${UI.field({ name: "color", label: "Kleur", type: "color", value: c.color, col: 6 })}
        <div class="col-12"><span class="form-label d-block">Icoon</span><div class="d-flex flex-wrap gap-2">${iconPicker}</div></div>
      </div>`,
      onSubmit(values) {
        const errors = Validate.category(values, existing?.id);
        if (Object.keys(errors).length) return errors;
        const record = { name: values.name, type: values.type, icon: values.icon || "bi-three-dots", color: values.color };
        if (existing) Store.update("categories", existing.id, record);
        else Store.add("categories", record, "cat");
        UI.toast(existing ? "Je wijzigingen zijn bewaard." : "Categorie toegevoegd.");
      },
    });
  },

  remove(id) {
    const category = Store.get("categories", id);
    const usage = CategoryUsage.count(id);

    if (usage === 0) {
      return UI.confirm({
        title: "Categorie verwijderen?",
        message: `Je verwijdert de categorie <strong>${Utils.escapeHtml(category.name)}</strong>.`,
        onConfirm() {
          Store.remove("categories", id);
          UI.toast("Categorie verwijderd.");
        },
      });
    }

    // In gebruik: eerst laten verplaatsen naar een andere categorie van hetzelfde type
    const alternatives = Store.all("categories").filter((c) => c.type === category.type && c.id !== id);
    if (!alternatives.length) {
      return UI.toast(`Deze categorie wordt nog ${usage} keer gebruikt en er is geen andere ${category.type}scategorie om naar te verplaatsen.`, "danger");
    }
    UI.openForm({
      title: "Categorie is nog in gebruik",
      submitLabel: "Verplaatsen en verwijderen",
      body: `<div class="row g-3">
        <div class="col-12"><div class="alert-mv warning"><i class="bi bi-exclamation-triangle"></i><div>Deze categorie wordt nog gebruikt door ${usage} transactie(s), budget(ten) of vaste last(en). Kies naar welke categorie die verplaatst worden.</div></div></div>
        ${UI.field({ name: "target", label: "Verplaatsen naar", options: UI.options(alternatives, "Kies een categorie"), value: "" })}
      </div>`,
      onSubmit(values) {
        if (!Store.get("categories", values.target)) return { target: "Kies een categorie om naar te verplaatsen." };
        const d = Store.data;
        // Budgetten samenvoegen: bestaat er al een budget voor de doelcategorie in die maand, dan tellen we de limieten op
        d.budgets.filter((b) => b.categoryId === id).forEach((b) => {
          const existing = d.budgets.find((x) => x.categoryId === values.target && x.month === b.month);
          if (existing) {
            existing.limit = Utils.round2(existing.limit + b.limit);
            b.remove = true;
          } else b.categoryId = values.target;
        });
        d.budgets = d.budgets.filter((b) => !b.remove);
        d.transactions.forEach((t) => t.categoryId === id && (t.categoryId = values.target));
        d.recurring.forEach((r) => r.categoryId === id && (r.categoryId = values.target));
        Store.remove("categories", id);
        UI.toast(`Items verplaatst naar ${Store.categoryName(values.target)} en categorie verwijderd.`);
      },
    });
  },
};

Pages.categorieen = { title: "Categorieën", render: CategoriesPage.render };
