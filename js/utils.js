/* =========================================================
   utils.js — kleine hulpfuncties (formatteren, datums, id's)
   Geen businesslogica hier: enkel herbruikbare helpers.
   ========================================================= */

const Utils = {
  /* ---------- Geld ---------- */

  // Rond af op 2 decimalen om afrondingsfouten (0.1 + 0.2) te vermijden
  round2(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  },

  // 1234.5 -> "€ 1.234,50"
  formatEUR(value) {
    return new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" }).format(value || 0);
  },

  // Bedrag met + of - teken (voor transacties)
  formatSigned(value) {
    const sign = value > 0 ? "+ " : value < 0 ? "− " : "";
    return sign + Utils.formatEUR(Math.abs(value));
  },

  formatPercent(value) {
    return Math.round(value) + "%";
  },

  /* ---------- Datums (altijd als tekst "JJJJ-MM-DD") ---------- */

  toISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  },

  todayISO() {
    return Utils.toISO(new Date());
  },

  parseISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  },

  isValidISODate(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return false;
    const date = Utils.parseISO(iso);
    return Utils.toISO(date) === iso; // vangt bv. 2026-02-31 op
  },

  addDays(iso, days) {
    const date = Utils.parseISO(iso);
    date.setDate(date.getDate() + days);
    return Utils.toISO(date);
  },

  // Maanden optellen; dag wordt begrensd (31 jan + 1 maand = 28/29 feb)
  addMonths(iso, months) {
    const [y, m, d] = iso.split("-").map(Number);
    const target = new Date(y, m - 1 + months, 1);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(d, lastDay));
    return Utils.toISO(target);
  },

  // "2026-11-30" -> "2026-11"
  monthKey(iso) {
    return iso.slice(0, 7);
  },

  currentMonthKey() {
    return Utils.monthKey(Utils.todayISO());
  },

  shiftMonthKey(monthKey, offset) {
    return Utils.monthKey(Utils.addMonths(monthKey + "-01", offset));
  },

  monthStart(monthKey) {
    return monthKey + "-01";
  },

  monthEnd(monthKey) {
    const [y, m] = monthKey.split("-").map(Number);
    return Utils.toISO(new Date(y, m, 0));
  },

  // "2026-11" -> "november 2026"
  monthLabel(monthKey, short = false) {
    const date = Utils.parseISO(monthKey + "-01");
    return date.toLocaleDateString("nl-BE", short ? { month: "short" } : { month: "long", year: "numeric" });
  },

  // "2026-11-30" -> "30 nov. 2026"
  formatDate(iso, withYear = true) {
    if (!iso) return "—";
    const options = withYear ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" };
    return Utils.parseISO(iso).toLocaleDateString("nl-BE", options);
  },

  formatLongDate(iso) {
    return Utils.parseISO(iso).toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  },

  daysBetween(fromIso, toIso) {
    const ms = Utils.parseISO(toIso) - Utils.parseISO(fromIso);
    return Math.round(ms / 86400000);
  },

  /* ---------- Overige ---------- */

  // Uniek id, bv. "tx-lq2k3a-8f1"
  createId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  },

  // Voorkomt dat gebruikersinvoer als HTML wordt uitgevoerd (XSS)
  escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  sum(list, getValue) {
    return Utils.round2(list.reduce((total, item) => total + getValue(item), 0));
  },

  greeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Goedemorgen";
    if (hour < 18) return "Goedemiddag";
    return "Goedenavond";
  },

  prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  },
};
