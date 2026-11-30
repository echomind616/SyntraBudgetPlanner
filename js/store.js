/* =========================================================
   store.js — gegevensbeheer (state + localStorage)
   ---------------------------------------------------------
   De frontend is NIET gekoppeld aan de SQL-database.
   Alle gegevens leven in het geheugen (Store.data) en worden
   bewaard in localStorage van de browser, zodat ze een
   herlaad van de pagina overleven.
   ========================================================= */

const STORAGE_KEY = "moniva-data-v1";

const Store = {
  data: null,
  listeners: [],

  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      this.data = saved ? JSON.parse(saved) : Seed.create();
    } catch (error) {
      // Kapotte of geblokkeerde opslag: start opnieuw met demogegevens
      console.warn("Opgeslagen gegevens konden niet gelezen worden.", error);
      this.data = Seed.create();
    }
    this.save(false);
  },

  // Bewaar en verwittig de app dat er iets veranderde
  save(notify = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (error) {
      UI.toast("Je wijzigingen konden niet bewaard worden in de browser.", "danger");
    }
    if (notify) this.listeners.forEach((listener) => listener());
  },

  onChange(listener) {
    this.listeners.push(listener);
  },

  resetDemo() {
    this.data = Seed.create();
    this.save();
  },

  clearAll() {
    const { user, settings } = this.data;
    this.data = { version: 1, user, settings, accounts: [], categories: [], transactions: [], budgets: [], goals: [], recurring: [] };
    this.save();
  },

  /* ---------- Generieke CRUD ---------- */

  all(collection) {
    return this.data[collection];
  },

  get(collection, id) {
    return this.data[collection].find((item) => item.id === id) || null;
  },

  add(collection, item, prefix) {
    const record = { ...item, id: Utils.createId(prefix) };
    this.data[collection].push(record);
    this.save();
    return record;
  },

  update(collection, id, changes) {
    const record = this.get(collection, id);
    if (!record) throw new Error("Dit item bestaat niet meer.");
    Object.assign(record, changes);
    this.save();
    return record;
  },

  remove(collection, id) {
    const before = this.data[collection].length;
    this.data[collection] = this.data[collection].filter((item) => item.id !== id);
    if (this.data[collection].length === before) throw new Error("Dit item bestaat niet meer.");
    this.save();
  },

  /* ---------- Handige opzoekfuncties ---------- */

  categoryName(id) {
    return this.get("categories", id)?.name || "Zonder categorie";
  },

  accountName(id) {
    return this.get("accounts", id)?.name || "Onbekende rekening";
  },
};
