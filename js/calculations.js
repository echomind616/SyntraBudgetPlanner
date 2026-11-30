/* =========================================================
   calculations.js — ALLE financiële berekeningen
   ---------------------------------------------------------
   Eén centrale plek, zodat dashboard, budgetten en rapporten
   altijd dezelfde cijfers tonen. Pagina's rekenen zelf niets
   uit; ze roepen enkel functies uit Calc aan.

   Businessregel 1: budgetbewaking  -> Calc.budgetStatus()
   Businessregel 2: veilig te besteden -> Calc.safeToSpend()
   ========================================================= */

const Calc = {
  /* ---------- Hulp ---------- */

  tx() {
    return Store.all("transactions");
  },

  frequencyInMonths(frequency) {
    return { maandelijks: 1, driemaandelijks: 3, jaarlijks: 12 }[frequency] || 1;
  },

  // Volgende datum volgens de frequentie van een vaste last
  nextDate(iso, frequency) {
    if (frequency === "wekelijks") return Utils.addDays(iso, 7);
    return Utils.addMonths(iso, Calc.frequencyInMonths(frequency));
  },

  /* ---------- Saldi ---------- */

  // Saldo = beginsaldo + inkomsten - uitgaven - uitgaande overschrijvingen + inkomende overschrijvingen
  // Enkel transacties t.e.m. 'untilDate' tellen mee (geplande toekomstige transacties niet).
  accountBalance(accountId, untilDate = Utils.todayISO()) {
    const account = Store.get("accounts", accountId);
    if (!account) return 0;
    let balance = Number(account.initialBalance);
    Calc.tx().forEach((t) => {
      if (t.date > untilDate) return;
      if (t.type === "inkomen" && t.accountId === accountId) balance += t.amount;
      if (t.type === "uitgave" && t.accountId === accountId) balance -= t.amount;
      if (t.type === "overschrijving") {
        if (t.accountId === accountId) balance -= t.amount;
        if (t.toAccountId === accountId) balance += t.amount;
      }
    });
    return Utils.round2(balance);
  },

  // Totaal vermogen over alle actieve rekeningen
  totalBalance(untilDate = Utils.todayISO()) {
    return Utils.sum(Store.all("accounts").filter((a) => a.active), (a) => Calc.accountBalance(a.id, untilDate));
  },

  // Beschikbaar = betaalrekeningen + cash (spaargeld telt NIET als vrij besteedbaar)
  availableBalance() {
    const spendable = Store.all("accounts").filter((a) => a.active && a.type !== "spaarrekening");
    return Utils.sum(spendable, (a) => Calc.accountBalance(a.id));
  },

  /* ---------- Maandtotalen ---------- */

  transactionsInMonth(monthKey) {
    return Calc.tx().filter((t) => Utils.monthKey(t.date) === monthKey);
  },

  // Overschrijvingen tussen eigen rekeningen zijn geen inkomen of uitgave
  monthTotals(monthKey) {
    const list = Calc.transactionsInMonth(monthKey);
    const income = Utils.sum(list.filter((t) => t.type === "inkomen"), (t) => t.amount);
    const expense = Utils.sum(list.filter((t) => t.type === "uitgave"), (t) => t.amount);
    const saved = Utils.sum(list.filter((t) => t.type === "overschrijving" && t.goalId), (t) => t.amount);
    const net = Utils.round2(income - expense);
    const savingsRate = income > 0 ? (net / income) * 100 : 0;
    return { income, expense, net, saved, savingsRate };
  },

  // Procentuele verandering t.o.v. vorige waarde (null als niet te berekenen)
  change(current, previous) {
    if (!previous) return null;
    return ((current - previous) / Math.abs(previous)) * 100;
  },

  spentInCategory(categoryId, monthKey) {
    return Utils.sum(
      Calc.transactionsInMonth(monthKey).filter((t) => t.type === "uitgave" && t.categoryId === categoryId),
      (t) => t.amount
    );
  },

  // Uitgaven per categorie voor een maand (of periode), aflopend gesorteerd
  categoryBreakdown(fromMonth, toMonth = fromMonth) {
    const expenses = Calc.tx().filter((t) => {
      const m = Utils.monthKey(t.date);
      return t.type === "uitgave" && m >= fromMonth && m <= toMonth;
    });
    const total = Utils.sum(expenses, (t) => t.amount);
    const perCategory = {};
    expenses.forEach((t) => {
      perCategory[t.categoryId] = (perCategory[t.categoryId] || 0) + t.amount;
    });
    return Object.entries(perCategory)
      .map(([categoryId, amount]) => {
        const category = Store.get("categories", categoryId);
        return {
          categoryId,
          name: category?.name || "Zonder categorie",
          color: category?.color || "#8A9488",
          icon: category?.icon || "bi-tag",
          amount: Utils.round2(amount),
          percent: total ? (amount / total) * 100 : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  },

  /* =========================================================
     BUSINESSREGEL 1 — Budgetbewaking
     Vergelijkt uitgaven in een categorie met het budget van
     die maand en bepaalt een waarschuwingsniveau:
       ok        < drempel (standaard 80%)
       warning   >= drempel
       reached   precies 100%
       exceeded  > 100%
     ========================================================= */
  budgetStatus(budget) {
    const threshold = Store.data.settings.warningThreshold || 80;
    const spent = Calc.spentInCategory(budget.categoryId, budget.month);
    const limit = Number(budget.limit);
    const remaining = Utils.round2(limit - spent);
    const percent = limit > 0 ? (spent / limit) * 100 : 0;
    const name = Store.categoryName(budget.categoryId);

    let level = "ok";
    let message = `Nog ${Utils.formatEUR(remaining)} beschikbaar.`;
    if (spent > limit) {
      level = "exceeded";
      message = `Budget overschreden met ${Utils.formatEUR(Math.abs(remaining))}.`;
    } else if (spent === limit && limit > 0) {
      level = "reached";
      message = "Budget volledig opgebruikt.";
    } else if (percent >= threshold) {
      level = "warning";
      message = `${Math.round(percent)}% gebruikt — nog ${Utils.formatEUR(remaining)} over.`;
    }
    return { budget, name, spent, limit, remaining, percent, level, message };
  },

  budgetFor(categoryId, monthKey) {
    return Store.all("budgets").find((b) => b.categoryId === categoryId && b.month === monthKey) || null;
  },

  // Na het bewaren van een uitgave: geeft de status terug als er een waarschuwing nodig is
  budgetAlertFor(categoryId, date) {
    const budget = Calc.budgetFor(categoryId, Utils.monthKey(date));
    if (!budget) return null;
    const status = Calc.budgetStatus(budget);
    return status.level === "ok" ? null : status;
  },

  /* ---------- Vaste lasten ---------- */

  recurringStatus(payment) {
    const today = Utils.todayISO();
    if (!payment.active) return { label: "Inactief", tone: "muted" };
    if (payment.nextDueDate < today) return { label: "Te laat", tone: "danger" };
    if (Utils.daysBetween(today, payment.nextDueDate) <= 7) return { label: "Binnenkort", tone: "warning" };
    return { label: "Gepland", tone: "success" };
  },

  // Alle onbetaalde vervaldagen t.e.m. 'untilDate' (ook achterstallige).
  // Een wekelijkse betaling kan dus meerdere keren voorkomen.
  upcomingOccurrences(untilDate) {
    const result = [];
    Store.all("recurring")
      .filter((p) => p.active)
      .forEach((payment) => {
        let date = payment.nextDueDate;
        let guard = 0;
        while (date <= untilDate && guard < 60) {
          result.push({ payment, date, amount: payment.amount });
          date = Calc.nextDate(date, payment.frequency);
          guard++;
        }
      });
    return result.sort((a, b) => a.date.localeCompare(b.date));
  },

  /* ---------- Spaardoelen ---------- */

  // Gespaard bedrag = som van alle spaarbijdragen (overschrijvingen gekoppeld aan het doel)
  goalSaved(goalId) {
    return Utils.sum(Calc.tx().filter((t) => t.goalId === goalId), (t) => t.amount);
  },

  goalProgress(goal) {
    const today = Utils.todayISO();
    const saved = Calc.goalSaved(goal.id);
    const remaining = Utils.round2(Math.max(0, goal.target - saved));
    const percent = goal.target > 0 ? Math.min(100, (saved / goal.target) * 100) : 0;
    const daysLeft = Utils.daysBetween(today, goal.targetDate);
    const monthsLeft = Math.max(1, Math.ceil(daysLeft / 30));
    const neededPerMonth = remaining > 0 ? Utils.round2(remaining / monthsLeft) : 0;
    const contributedThisMonth = Utils.sum(
      Calc.tx().filter((t) => t.goalId === goal.id && Utils.monthKey(t.date) === Utils.currentMonthKey()),
      (t) => t.amount
    );
    return { saved, remaining, percent, daysLeft, neededPerMonth, contributedThisMonth, completed: remaining === 0 };
  },

  totalSaved() {
    return Utils.sum(Store.all("goals"), (g) => Calc.goalSaved(g.id));
  },

  // Wat moet er deze maand nog opzij volgens de spaarplannen?
  // Reeds gestorte bijdragen staan al niet meer op de betaalrekening -> niet opnieuw aftrekken.
  plannedSavingsRemaining() {
    return Utils.sum(Store.all("goals"), (goal) => {
      const p = Calc.goalProgress(goal);
      if (p.completed) return 0;
      const plan = Math.min(Number(goal.monthlyPlan) || 0, p.remaining);
      return Math.max(0, plan - p.contributedThisMonth);
    });
  },

  /* =========================================================
     BUSINESSREGEL 2 — Veilig te besteden (safe-to-spend)
     ---------------------------------------------------------
     Veilig = beschikbaar saldo
              - openstaande vaste lasten (komende X dagen)
              - nog te storten spaarbedrag deze maand
              - resterende budgetreserveringen deze maand

     Regels tegen dubbeltelling:
     1. Beschikbaar saldo bevat enkel betaalrekening + cash en
        enkel transacties t.e.m. vandaag. Reeds betaalde uitgaven
        zitten er dus al in en worden niet opnieuw afgetrokken.
     2. Een vaste last wordt pas van het saldo afgetrokken als ze
        als "betaald" gemarkeerd wordt; tot dan telt ze enkel als
        openstaande verplichting. Na betaling schuift de
        vervaldatum op, zodat ze niet meer meetelt.
     3. Budgetreservering = max(0, limiet - reeds uitgegeven -
        openstaande vaste lasten in dezelfde categorie deze maand),
        zodat een vaste last niet zowel als rekening als als
        budget wordt afgetrokken.
     4. Spaarbijdragen die al gestort zijn, worden niet meer
        gereserveerd.
     ========================================================= */
  safeToSpend() {
    const today = Utils.todayISO();
    const month = Utils.monthKey(today);
    const horizonDays = Store.data.settings.upcomingDays || 30;
    const horizon = Utils.addDays(today, horizonDays);

    const available = Calc.availableBalance();
    const occurrences = Calc.upcomingOccurrences(horizon);
    const upcoming = Utils.sum(occurrences, (o) => o.amount);
    const savings = Calc.plannedSavingsRemaining();

    const reservations = Utils.sum(
      Store.all("budgets").filter((b) => b.month === month),
      (budget) => {
        const spent = Calc.spentInCategory(budget.categoryId, month);
        const billsInCategory = Utils.sum(
          occurrences.filter((o) => o.payment.categoryId === budget.categoryId && Utils.monthKey(o.date) === month),
          (o) => o.amount
        );
        return Math.max(0, budget.limit - spent - billsInCategory);
      }
    );

    const amount = Utils.round2(available - upcoming - savings - reservations);

    let status = "ok";
    let message = "Dit bedrag kan je veilig uitgeven, rekening houdend met je vaste lasten, spaarplan en budgetten.";
    if (Store.all("accounts").length === 0) {
      status = "incomplete";
      message = "Voeg eerst een rekening toe om dit te kunnen berekenen.";
    } else if (available <= 0) {
      status = "negative";
      message = "Je beschikbare saldo staat op of onder nul. Vermijd extra uitgaven.";
    } else if (amount < 0) {
      status = "negative";
      message = `Je komt ${Utils.formatEUR(Math.abs(amount))} tekort om al je verplichtingen te dekken.`;
    } else if (amount < available * 0.1) {
      status = "tight";
      message = "Er is weinig ruimte. Wees voorzichtig met extra uitgaven.";
    }

    return { available, upcoming, savings, reservations, amount, status, message, horizonDays, occurrences };
  },

  /* ---------- Cashflow-grafiek ---------- */

  // range: "7d" | "30d" (per dag) of "6m" | "12m" (per maand)
  cashflowSeries(range) {
    const today = Utils.todayISO();
    const points = [];

    if (range === "7d" || range === "30d") {
      const days = range === "7d" ? 7 : 30;
      for (let i = days - 1; i >= 0; i--) {
        const date = Utils.addDays(today, -i);
        const list = Calc.tx().filter((t) => t.date === date);
        points.push(Calc.seriesPoint(list, Utils.formatDate(date, false)));
      }
    } else {
      const months = range === "6m" ? 6 : 12;
      for (let i = months - 1; i >= 0; i--) {
        const month = Utils.shiftMonthKey(Utils.monthKey(today), -i);
        points.push(Calc.seriesPoint(Calc.transactionsInMonth(month), Utils.monthLabel(month, true)));
      }
    }
    return points;
  },

  seriesPoint(list, label) {
    const income = Utils.sum(list.filter((t) => t.type === "inkomen"), (t) => t.amount);
    const expense = Utils.sum(list.filter((t) => t.type === "uitgave"), (t) => t.amount);
    return { label, income, expense, net: Utils.round2(income - expense) };
  },

  /* ---------- Rapporten ---------- */

  monthRange(fromMonth, toMonth) {
    const months = [];
    let month = fromMonth;
    while (month <= toMonth && months.length < 36) {
      months.push(month);
      month = Utils.shiftMonthKey(month, 1);
    }
    return months;
  },

  monthlyReport(fromMonth, toMonth) {
    let previous = Calc.monthTotals(Utils.shiftMonthKey(fromMonth, -1));
    return Calc.monthRange(fromMonth, toMonth).map((month) => {
      const totals = Calc.monthTotals(month);
      const row = { month, ...totals, expenseChange: Calc.change(totals.expense, previous.expense) };
      previous = totals;
      return row;
    });
  },
};

/* =========================================================
   Acties met financiële gevolgen (wijzigen meerdere items)
   ========================================================= */
const FinanceActions = {
  // Vaste last betalen: maakt een uitgave aan en schuift de vervaldatum op
  payRecurring(paymentId) {
    const payment = Store.get("recurring", paymentId);
    if (!payment) throw new Error("Deze vaste last bestaat niet meer.");
    if (!payment.active) throw new Error("Een inactieve vaste last kan niet betaald worden.");
    if (!Store.get("accounts", payment.accountId)) throw new Error("De gekoppelde rekening bestaat niet meer. Kies eerst een andere rekening.");

    Store.data.transactions.push({
      id: Utils.createId("tx"),
      type: "uitgave",
      description: payment.name,
      amount: payment.amount,
      categoryId: payment.categoryId,
      accountId: payment.accountId,
      toAccountId: null,
      date: Utils.todayISO(),
      paymentMethod: "domiciliëring",
      notes: `Vervaldag ${Utils.formatDate(payment.nextDueDate)}`,
      goalId: null,
      recurringId: payment.id,
    });
    payment.nextDueDate = Calc.nextDate(payment.nextDueDate, payment.frequency);
    Store.save();
    return payment;
  },

  // Spaarbijdrage: overschrijving van een rekening naar de spaarrekening
  addContribution(goalId, amount, fromAccountId, date) {
    const savingsAccount = Store.all("accounts").find((a) => a.type === "spaarrekening" && a.active);
    if (!savingsAccount) throw new Error("Maak eerst een actieve spaarrekening aan.");
    const goal = Store.get("goals", goalId);
    Store.data.transactions.push({
      id: Utils.createId("tx"),
      type: "overschrijving",
      description: `Spaarbijdrage: ${goal.name}`,
      amount: Utils.round2(amount),
      categoryId: null,
      accountId: fromAccountId,
      toAccountId: savingsAccount.id,
      date,
      paymentMethod: "overschrijving",
      notes: "",
      goalId,
      recurringId: null,
    });
    Store.save();
  },
};
