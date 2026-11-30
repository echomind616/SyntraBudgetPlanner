/* =========================================================
   seed.js — fictieve demogegevens voor de frontend
   ---------------------------------------------------------
   De gegevens worden gegenereerd relatief t.o.v. vandaag:
   de laatste 6 maanden (huidige maand t.e.m. vandaag).
   Zo ziet het dashboard er bij elke demo actueel uit.
   Een vaste "random" generator zorgt dat elke reset
   exact dezelfde gegevens oplevert (reproduceerbaar testen).
   ========================================================= */

const Seed = {
  create() {
    const today = Utils.todayISO();
    const currentMonth = Utils.monthKey(today);
    const firstMonth = Utils.shiftMonthKey(currentMonth, -5);

    // Deterministische pseudo-random generator (zelfde getallen bij elke reset)
    let state = 20261130;
    const random = () => {
      state = (state * 1664525 + 1013904223) % 4294967296;
      return state / 4294967296;
    };
    const between = (min, max) => Utils.round2(min + random() * (max - min));

    const user = { id: "usr-1", name: "Lotte Vermeulen", email: "lotte.vermeulen@voorbeeld.be", createdAt: Utils.monthStart(firstMonth) };

    const accounts = [
      { id: "acc-zicht", name: "Zichtrekening", type: "betaalrekening", initialBalance: 1450, currency: "EUR", active: true },
      { id: "acc-spaar", name: "Spaarrekening", type: "spaarrekening", initialBalance: 2400, currency: "EUR", active: true },
      { id: "acc-cash", name: "Portemonnee", type: "cash", initialBalance: 80, currency: "EUR", active: true },
    ];

    const categories = [
      { id: "cat-loon", name: "Loon", type: "inkomen", icon: "bi-briefcase", color: "#285B42" },
      { id: "cat-bijverdienste", name: "Bijverdienste", type: "inkomen", icon: "bi-stars", color: "#36875C" },
      { id: "cat-overig-in", name: "Overig inkomen", type: "inkomen", icon: "bi-plus-circle", color: "#8FAF7E" },
      { id: "cat-wonen", name: "Wonen", type: "uitgave", icon: "bi-house-door", color: "#285B42" },
      { id: "cat-boodschappen", name: "Boodschappen", type: "uitgave", icon: "bi-basket", color: "#9CC23F" },
      { id: "cat-vervoer", name: "Vervoer", type: "uitgave", icon: "bi-bicycle", color: "#4E7C63" },
      { id: "cat-ontspanning", name: "Ontspanning", type: "uitgave", icon: "bi-music-note-beamed", color: "#D69A38" },
      { id: "cat-shopping", name: "Shopping", type: "uitgave", icon: "bi-bag", color: "#B5651D" },
      { id: "cat-abonnementen", name: "Abonnementen", type: "uitgave", icon: "bi-arrow-repeat", color: "#6E8F5E" },
      { id: "cat-gezondheid", name: "Gezondheid", type: "uitgave", icon: "bi-heart-pulse", color: "#C94B4B" },
      { id: "cat-overig-uit", name: "Overig", type: "uitgave", icon: "bi-three-dots", color: "#8A9488" },
    ];

    // Vaste lasten: dag van de maand waarop ze vervallen
    const recurringTemplates = [
      { id: "rec-huur", name: "Huur studio", amount: 690, categoryId: "cat-wonen", frequency: "maandelijks", day: 1, active: true },
      { id: "rec-internet", name: "Internet & tv", amount: 49.5, categoryId: "cat-wonen", frequency: "maandelijks", day: 5, active: true },
      { id: "rec-streaming", name: "Streamingdienst", amount: 13.99, categoryId: "cat-abonnementen", frequency: "maandelijks", day: 12, active: true },
      { id: "rec-gsm", name: "Gsm-abonnement", amount: 20, categoryId: "cat-abonnementen", frequency: "maandelijks", day: 20, active: true },
      { id: "rec-fitness", name: "Fitness", amount: 29.99, categoryId: "cat-gezondheid", frequency: "maandelijks", day: 8, active: true },
      { id: "rec-verzekering", name: "Familiale verzekering", amount: 96, categoryId: "cat-wonen", frequency: "driemaandelijks", day: 15, active: true },
    ];

    const goals = [
      { id: "goal-nood", name: "Noodfonds", target: 3000, targetDate: Utils.addMonths(today, 14), monthlyPlan: 150, description: "Drie maanden vaste kosten als buffer." },
      { id: "goal-reis", name: "Citytrip Lissabon", target: 900, targetDate: Utils.addMonths(today, 7), monthlyPlan: 75, description: "Vlucht en verblijf voor vier nachten." },
      { id: "goal-laptop", name: "Nieuwe laptop", target: 1200, targetDate: Utils.addMonths(today, 10), monthlyPlan: 50, description: "Voor school en freelance werk." },
    ];

    const transactions = [];
    const addTx = (tx) => {
      if (tx.date > today) return; // nooit transacties in de toekomst aanmaken
      transactions.push({
        id: `tx-seed-${transactions.length + 1}`,
        type: tx.type,
        description: tx.description,
        amount: Utils.round2(tx.amount),
        categoryId: tx.categoryId || null,
        accountId: tx.accountId || "acc-zicht",
        toAccountId: tx.toAccountId || null,
        date: tx.date,
        paymentMethod: tx.paymentMethod || "bankkaart",
        notes: tx.notes || "",
        goalId: tx.goalId || null,
        recurringId: tx.recurringId || null,
      });
    };

    const groceryShops = ["Supermarkt", "Buurtwinkel", "Bakker", "Markt", "Biowinkel"];
    const funItems = ["Cinema", "Concertticket", "Etentje met vrienden", "Bowling", "Café"];
    const shopItems = ["Kledingwinkel", "Boekhandel", "Elektronicazaak", "Schoenenwinkel"];

    for (let offset = -5; offset <= 0; offset++) {
      const month = Utils.shiftMonthKey(currentMonth, offset);
      const day = (d) => `${month}-${String(d).padStart(2, "0")}`;

      addTx({ type: "inkomen", description: "Loon", amount: 2150, categoryId: "cat-loon", date: day(1), paymentMethod: "overschrijving" });
      if (offset % 2 === 0) {
        addTx({ type: "inkomen", description: "Freelance webdesign", amount: between(150, 320), categoryId: "cat-bijverdienste", date: day(18), paymentMethod: "overschrijving" });
      }

      // Vaste lasten die in deze maand vervielen
      recurringTemplates.forEach((rec) => {
        const quarterly = rec.frequency === "driemaandelijks";
        if (quarterly && (offset + 6) % 3 !== 0) return;
        addTx({ type: "uitgave", description: rec.name, amount: rec.amount, categoryId: rec.categoryId, date: day(rec.day), paymentMethod: "domiciliëring", recurringId: rec.id });
      });

      // Boodschappen (6 per maand)
      [3, 7, 11, 16, 21, 26].forEach((d, i) => {
        addTx({ type: "uitgave", description: groceryShops[i % groceryShops.length], amount: between(28, 72), categoryId: "cat-boodschappen", date: day(d) });
      });

      addTx({ type: "uitgave", description: "Treinabonnement", amount: 39.5, categoryId: "cat-vervoer", date: day(2), paymentMethod: "bankkaart" });
      addTx({ type: "uitgave", description: "Fietsonderhoud", amount: between(12, 45), categoryId: "cat-vervoer", date: day(19) });

      addTx({ type: "uitgave", description: funItems[(offset + 5) % funItems.length], amount: between(18, 55), categoryId: "cat-ontspanning", date: day(9), paymentMethod: "cash", accountId: "acc-cash" });
      addTx({ type: "uitgave", description: funItems[(offset + 7) % funItems.length], amount: between(25, 60), categoryId: "cat-ontspanning", date: day(23) });

      addTx({ type: "uitgave", description: shopItems[(offset + 5) % shopItems.length], amount: between(35, 140), categoryId: "cat-shopping", date: day(14) });
      addTx({ type: "uitgave", description: "Muziekdienst", amount: 10.99, categoryId: "cat-abonnementen", date: day(4) });

      // Spaarbijdragen = overschrijving zicht -> spaar, gekoppeld aan een doel
      goals.forEach((goal) => {
        addTx({ type: "overschrijving", description: `Spaarbijdrage: ${goal.name}`, amount: goal.monthlyPlan, accountId: "acc-zicht", toAccountId: "acc-spaar", date: day(2), paymentMethod: "overschrijving", goalId: goal.id });
      });

      // Cash afhalen = overschrijving zicht -> portemonnee
      addTx({ type: "overschrijving", description: "Geld afhalen", amount: 60, accountId: "acc-zicht", toAccountId: "acc-cash", date: day(8), paymentMethod: "cash" });
    }

    // Volgende vervaldatum van elke vaste last = eerstvolgende datum na de laatst betaalde
    const recurring = recurringTemplates.map((rec) => {
      const paid = transactions.filter((t) => t.recurringId === rec.id).map((t) => t.date).sort();
      const step = Calc.frequencyInMonths(rec.frequency);
      const lastPaid = paid[paid.length - 1];
      const startDate = paid[0] || Utils.monthStart(firstMonth);
      const nextDueDate = lastPaid ? Utils.addMonths(lastPaid, step) : `${currentMonth}-${String(rec.day).padStart(2, "0")}`;
      return { id: rec.id, name: rec.name, amount: rec.amount, categoryId: rec.categoryId, accountId: "acc-zicht", frequency: rec.frequency, startDate, nextDueDate, active: rec.active };
    });

    // Budgetten voor vorige en huidige maand
    const budgetLimits = { "cat-boodschappen": 320, "cat-vervoer": 90, "cat-ontspanning": 80, "cat-shopping": 120, "cat-abonnementen": 50 };
    const budgets = [];
    [Utils.shiftMonthKey(currentMonth, -1), currentMonth].forEach((month) => {
      Object.entries(budgetLimits).forEach(([categoryId, limit]) => {
        budgets.push({ id: `bud-${month}-${categoryId}`, categoryId, month, limit });
      });
    });

    return {
      version: 1,
      user,
      accounts,
      categories,
      transactions,
      budgets,
      goals,
      recurring,
      settings: { warningThreshold: 80, upcomingDays: 30 },
    };
  },
};
