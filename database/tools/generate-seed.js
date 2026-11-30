/* =========================================================
   generate-seed.js — maakt database/seed.sql aan
   ---------------------------------------------------------
   Gebruikt EXACT dezelfde demogegevens als de frontend
   (js/seed.js), met als referentiedatum 30 november 2026.
   Zo komen de cijfers in de app en in de database overeen.

   Uitvoeren (vanuit de projectmap):
     node database/tools/generate-seed.js
   ========================================================= */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const REFERENCE_DATE = [2026, 10, 30]; // 30 november 2026 (maand is 0-gebaseerd)
const root = path.join(__dirname, "..", "..");

// 1. Frontendbestanden inladen met een vaste "vandaag"
const RealDate = Date;
class FixedDate extends RealDate {
  constructor(...args) {
    super(...(args.length ? args : [...REFERENCE_DATE, 12]));
  }
  static now() {
    return new RealDate(...REFERENCE_DATE, 12).getTime();
  }
}
const context = vm.createContext({ Date: FixedDate, Intl, Math, Number, String, Object, console, window: {} });
const load = (file) => vm.runInContext(fs.readFileSync(path.join(root, file), "utf8").replace(/^const (\w+) =/m, "var $1 ="), context);
["js/utils.js", "js/calculations.js", "js/seed.js"].forEach(load);
const data = vm.runInContext("Seed.create()", context);

// 2. Tekst-id's (bv. "acc-zicht") omzetten naar getallen
const idMap = {};
const mapIds = (list) => list.forEach((item, index) => (idMap[item.id] = index + 1));
["accounts", "categories", "recurring", "transactions", "goals"].forEach((key) => mapIds(data[key]));

const q = (value) => (value === null || value === undefined || value === "" ? "NULL" : `'${String(value).replace(/'/g, "''")}'`);
const id = (value) => (value ? idMap[value] : "NULL");
const lines = [];
const out = (text = "") => lines.push(text);

out("-- =========================================================");
out("-- Moniva — fictieve testgegevens (PostgreSQL)");
out("-- Gegenereerd door database/tools/generate-seed.js");
out("-- Referentiedatum: 30 november 2026 (zelfde data als de frontend-demo)");
out("-- Uitvoeren NA schema.sql:  psql -U postgres -d moniva -f database/seed.sql");
out("-- =========================================================");
out();
out("BEGIN;");
out();

out("-- Gebruiker");
out(`INSERT INTO users (user_id, name, email, created_at) VALUES (1, ${q(data.user.name)}, ${q(data.user.email)}, ${q(data.user.createdAt)});`);
out();

out("-- Rekeningen");
out("INSERT INTO accounts (account_id, user_id, account_name, account_type, initial_balance, currency, is_active) VALUES");
out(data.accounts.map((a) => `  (${id(a.id)}, 1, ${q(a.name)}, ${q(a.type)}, ${a.initialBalance.toFixed(2)}, 'EUR', ${a.active})`).join(",\n") + ";");
out();

out("-- Categorieën");
out("INSERT INTO categories (category_id, user_id, category_name, category_type, icon, colour) VALUES");
out(data.categories.map((c) => `  (${id(c.id)}, 1, ${q(c.name)}, ${q(c.type)}, ${q(c.icon)}, ${q(c.color)})`).join(",\n") + ";");
out();

out("-- Vaste lasten");
out("INSERT INTO recurring_payments (payment_id, account_id, category_id, payment_name, amount, frequency, start_date, next_due_date, is_active) VALUES");
out(data.recurring.map((r) => `  (${id(r.id)}, ${id(r.accountId)}, ${id(r.categoryId)}, ${q(r.name)}, ${r.amount.toFixed(2)}, ${q(r.frequency)}, ${q(r.startDate)}, ${q(r.nextDueDate)}, ${r.active})`).join(",\n") + ";");
out();

out("-- Transacties (inkomsten, uitgaven en overschrijvingen)");
out("INSERT INTO transactions (transaction_id, account_id, to_account_id, category_id, recurring_id, description, amount, transaction_type, transaction_date, payment_method, notes) VALUES");
out(
  data.transactions
    .map((t) => `  (${id(t.id)}, ${id(t.accountId)}, ${id(t.toAccountId)}, ${id(t.categoryId)}, ${id(t.recurringId)}, ${q(t.description)}, ${t.amount.toFixed(2)}, ${q(t.type)}, ${q(t.date)}, ${q(t.paymentMethod)}, ${q(t.notes)})`)
    .join(",\n") + ";"
);
out();

out("-- Budgetten");
out("INSERT INTO budgets (budget_id, user_id, category_id, budget_month, budget_year, limit_amount) VALUES");
out(
  data.budgets
    .map((b, i) => {
      const [year, month] = b.month.split("-").map(Number);
      return `  (${i + 1}, 1, ${id(b.categoryId)}, ${month}, ${year}, ${Number(b.limit).toFixed(2)})`;
    })
    .join(",\n") + ";"
);
out();

out("-- Spaardoelen");
out("INSERT INTO savings_goals (goal_id, user_id, goal_name, target_amount, monthly_plan, target_date, description) VALUES");
out(data.goals.map((g) => `  (${id(g.id)}, 1, ${q(g.name)}, ${g.target.toFixed(2)}, ${g.monthlyPlan.toFixed(2)}, ${q(g.targetDate)}, ${q(g.description)})`).join(",\n") + ";");
out();

out("-- Spaarbijdragen (koppeling overschrijving <-> spaardoel)");
out("INSERT INTO savings_contributions (goal_id, transaction_id) VALUES");
out(data.transactions.filter((t) => t.goalId).map((t) => `  (${id(t.goalId)}, ${id(t.id)})`).join(",\n") + ";");
out();

out("-- Identity-tellers gelijkzetten met de ingevoegde id's");
["users:user_id", "accounts:account_id", "categories:category_id", "recurring_payments:payment_id", "transactions:transaction_id", "budgets:budget_id", "savings_goals:goal_id"].forEach((pair) => {
  const [table, column] = pair.split(":");
  out(`SELECT setval(pg_get_serial_sequence('${table}', '${column}'), (SELECT MAX(${column}) FROM ${table}));`);
});
out();
out("COMMIT;");

fs.writeFileSync(path.join(root, "database", "seed.sql"), lines.join("\n") + "\n", "utf8");
console.log(`seed.sql geschreven: ${data.transactions.length} transacties, ${data.budgets.length} budgetten, ${data.goals.length} doelen.`);
