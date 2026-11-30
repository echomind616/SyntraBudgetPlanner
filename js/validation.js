/* =========================================================
   validation.js — formuliervalidatie
   Elke functie geeft een object terug: { veldnaam: "foutmelding" }.
   Leeg object = geldig.
   ========================================================= */

const Validate = {
  required(errors, values, field, message) {
    if (!String(values[field] ?? "").trim()) errors[field] = message;
  },

  positiveAmount(errors, values, field, message = "Vul een geldig bedrag groter dan € 0 in.") {
    const amount = Number(values[field]);
    if (values[field] === "" || !Number.isFinite(amount) || amount <= 0) {
      errors[field] = message;
    } else if (amount > 1000000) {
      errors[field] = "Dit bedrag is onrealistisch hoog (max. € 1.000.000).";
    } else if (!/^\d+([.,]\d{1,2})?$/.test(String(values[field]))) {
      errors[field] = "Gebruik maximaal 2 cijfers na de komma.";
    }
  },

  date(errors, values, field, message = "Vul een geldige datum in.") {
    if (!Utils.isValidISODate(values[field])) errors[field] = message;
  },

  oneOf(errors, values, field, allowed, message) {
    if (!allowed.includes(values[field])) errors[field] = message;
  },

  exists(errors, values, field, collection, message) {
    if (!Store.get(collection, values[field])) errors[field] = message;
  },

  /* ---------- Per formulier ---------- */

  transaction(values) {
    const errors = {};
    Validate.oneOf(errors, values, "type", ["inkomen", "uitgave", "overschrijving"], "Kies een geldig transactietype.");
    Validate.required(errors, values, "description", "Geef een omschrijving in.");
    if (values.description && values.description.length > 80) errors.description = "Maximaal 80 tekens.";
    Validate.positiveAmount(errors, values, "amount");
    Validate.date(errors, values, "date");
    Validate.exists(errors, values, "accountId", "accounts", "Kies een rekening.");

    if (values.type === "overschrijving") {
      Validate.exists(errors, values, "toAccountId", "accounts", "Kies de rekening waarnaar je overschrijft.");
      if (!errors.toAccountId && values.toAccountId === values.accountId) {
        errors.toAccountId = "Van- en naar-rekening moeten verschillend zijn.";
      }
    } else {
      const category = Store.get("categories", values.categoryId);
      if (!category) errors.categoryId = "Kies een categorie.";
      else if (category.type !== values.type) errors.categoryId = `Kies een categorie van het type '${values.type}'.`;
    }
    if (values.date && Utils.isValidISODate(values.date)) {
      const max = Utils.addDays(Utils.todayISO(), 366);
      if (values.date > max) errors.date = "De datum mag niet meer dan een jaar in de toekomst liggen.";
    }
    return errors;
  },

  budget(values, editingId) {
    const errors = {};
    const category = Store.get("categories", values.categoryId);
    if (!category || category.type !== "uitgave") errors.categoryId = "Kies een uitgavencategorie.";
    if (!/^\d{4}-\d{2}$/.test(values.month || "")) errors.month = "Kies een geldige maand.";
    Validate.positiveAmount(errors, values, "limit", "Het budget moet groter zijn dan € 0.");
    // Dubbele budgetten vermijden: één budget per categorie per maand
    const duplicate = Store.all("budgets").find((b) => b.categoryId === values.categoryId && b.month === values.month && b.id !== editingId);
    if (duplicate && !errors.categoryId) errors.categoryId = "Er bestaat al een budget voor deze categorie in deze maand.";
    return errors;
  },

  goal(values, editingId) {
    const errors = {};
    Validate.required(errors, values, "name", "Geef je spaardoel een naam.");
    Validate.positiveAmount(errors, values, "target", "Het doelbedrag moet groter zijn dan € 0.");
    Validate.date(errors, values, "targetDate", "Kies een geldige streefdatum.");
    if (!errors.targetDate && values.targetDate <= Utils.todayISO()) errors.targetDate = "De streefdatum moet in de toekomst liggen.";
    const plan = Number(values.monthlyPlan || 0);
    if (!Number.isFinite(plan) || plan < 0) errors.monthlyPlan = "Het maandelijkse spaarbedrag mag niet negatief zijn.";
    if (editingId && !errors.target) {
      const saved = Calc.goalSaved(editingId);
      if (Number(values.target) < saved) errors.target = `Je hebt al ${Utils.formatEUR(saved)} gespaard. Het doel kan niet lager zijn.`;
    }
    const duplicate = Store.all("goals").find((g) => g.name.trim().toLowerCase() === String(values.name).trim().toLowerCase() && g.id !== editingId);
    if (duplicate) errors.name = "Er bestaat al een spaardoel met deze naam.";
    return errors;
  },

  contribution(values, goal) {
    const errors = {};
    Validate.positiveAmount(errors, values, "amount", "Een bijdrage moet groter zijn dan € 0.");
    Validate.date(errors, values, "date");
    const account = Store.get("accounts", values.accountId);
    if (!account) errors.accountId = "Kies de rekening waarvan je spaart.";
    else if (account.type === "spaarrekening") errors.accountId = "Kies een betaalrekening of cash, niet de spaarrekening zelf.";

    if (!errors.amount) {
      const amount = Number(values.amount);
      const remaining = Calc.goalProgress(goal).remaining;
      if (amount > remaining) errors.amount = `Je hebt nog maar ${Utils.formatEUR(remaining)} nodig voor dit doel.`;
      else if (account && amount > Calc.accountBalance(account.id)) errors.amount = `Onvoldoende saldo op ${account.name} (${Utils.formatEUR(Calc.accountBalance(account.id))}).`;
    }
    return errors;
  },

  recurring(values) {
    const errors = {};
    Validate.required(errors, values, "name", "Geef de vaste last een naam.");
    Validate.positiveAmount(errors, values, "amount");
    const category = Store.get("categories", values.categoryId);
    if (!category || category.type !== "uitgave") errors.categoryId = "Kies een uitgavencategorie.";
    Validate.exists(errors, values, "accountId", "accounts", "Kies een rekening.");
    Validate.oneOf(errors, values, "frequency", ["wekelijks", "maandelijks", "driemaandelijks", "jaarlijks"], "Kies een frequentie.");
    Validate.date(errors, values, "startDate", "Kies een geldige startdatum.");
    Validate.date(errors, values, "nextDueDate", "Kies een geldige vervaldatum.");
    if (!errors.startDate && !errors.nextDueDate && values.nextDueDate < values.startDate) {
      errors.nextDueDate = "De vervaldatum kan niet voor de startdatum liggen.";
    }
    return errors;
  },

  category(values, editingId) {
    const errors = {};
    Validate.required(errors, values, "name", "Geef de categorie een naam.");
    Validate.oneOf(errors, values, "type", ["inkomen", "uitgave"], "Kies inkomen of uitgave.");
    if (!/^#[0-9a-fA-F]{6}$/.test(values.color || "")) errors.color = "Kies een geldige kleur.";
    const duplicate = Store.all("categories").find(
      (c) => c.name.trim().toLowerCase() === String(values.name).trim().toLowerCase() && c.type === values.type && c.id !== editingId
    );
    if (duplicate) errors.name = "Deze categorie bestaat al.";
    if (editingId && values.type !== Store.get("categories", editingId).type && CategoryUsage.count(editingId) > 0) {
      errors.type = "Het type kan niet wijzigen zolang de categorie gebruikt wordt.";
    }
    return errors;
  },

  account(values, editingId) {
    const errors = {};
    Validate.required(errors, values, "name", "Geef de rekening een naam.");
    Validate.oneOf(errors, values, "type", ["betaalrekening", "spaarrekening", "cash"], "Kies een rekeningtype.");
    const balance = Number(values.initialBalance);
    if (values.initialBalance === "" || !Number.isFinite(balance)) errors.initialBalance = "Vul een geldig beginsaldo in (mag 0 zijn).";
    else if (balance < 0) errors.initialBalance = "Het beginsaldo mag niet negatief zijn.";
    const duplicate = Store.all("accounts").find((a) => a.name.trim().toLowerCase() === String(values.name).trim().toLowerCase() && a.id !== editingId);
    if (duplicate) errors.name = "Er bestaat al een rekening met deze naam.";
    return errors;
  },

  profile(values) {
    const errors = {};
    Validate.required(errors, values, "name", "Vul je naam in.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email || "")) errors.email = "Vul een geldig e-mailadres in.";
    return errors;
  },
};

// Telt hoe vaak een categorie gebruikt wordt (referentiële integriteit in de frontend)
const CategoryUsage = {
  count(categoryId) {
    const d = Store.data;
    return (
      d.transactions.filter((t) => t.categoryId === categoryId).length +
      d.budgets.filter((b) => b.categoryId === categoryId).length +
      d.recurring.filter((r) => r.categoryId === categoryId).length
    );
  },
};
