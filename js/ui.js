/* =========================================================
   ui.js — herbruikbare UI-componenten
   (meldingen, bevestiging, formulier-modal, velden,
    voortgangsbalken, count-up animatie, grafiek)
   ========================================================= */

const UI = {
  /* ---------- Toast-meldingen ---------- */

  toast(message, type = "success") {
    const icons = { success: "bi-check-circle-fill", warning: "bi-exclamation-triangle-fill", danger: "bi-x-octagon-fill", info: "bi-info-circle-fill" };
    const container = document.getElementById("toastContainer");
    const element = document.createElement("div");
    element.className = `toast ${type}`;
    element.setAttribute("role", type === "danger" ? "alert" : "status");
    element.setAttribute("aria-live", type === "danger" ? "assertive" : "polite");
    element.innerHTML = `
      <div class="toast-body">
        <i class="bi ${icons[type] || icons.info} toast-icon"></i>
        <div class="flex-grow-1">${Utils.escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-close-sm" data-bs-dismiss="toast" aria-label="Sluiten"></button>
      </div>`;
    container.appendChild(element);
    const toast = new bootstrap.Toast(element, { delay: type === "danger" || type === "warning" ? 6000 : 3500 });
    element.addEventListener("hidden.bs.toast", () => element.remove());
    toast.show();
  },

  /* ---------- Bevestigingsvenster (bv. verwijderen) ---------- */

  confirm({ title = "Ben je zeker?", message, confirmLabel = "Verwijderen", danger = true, onConfirm }) {
    const modalElement = document.getElementById("confirmModal");
    modalElement.querySelector(".modal-title").textContent = title;
    modalElement.querySelector(".modal-body").innerHTML = `<p class="mb-0">${message}</p>`;
    const button = modalElement.querySelector("[data-confirm]");
    button.textContent = confirmLabel;
    button.className = `btn ${danger ? "btn-danger" : "btn-primary"}`;

    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    button.onclick = () => {
      try {
        onConfirm();
        modal.hide();
      } catch (error) {
        UI.toast(error.message, "danger");
      }
    };
    modal.show();
  },

  /* ---------- Formulier in een modal ---------- */
  // onSubmit(values) geeft een object met fouten terug (of niets als alles goed is)
  openForm({ title, body, submitLabel = "Bewaren", onSubmit, onReady }) {
    const modalElement = document.getElementById("formModal");
    modalElement.querySelector(".modal-title").textContent = title;
    const form = modalElement.querySelector("form");
    form.querySelector(".modal-body").innerHTML = body;
    form.querySelector("[type=submit]").textContent = submitLabel;

    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    form.onsubmit = (event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      Object.keys(values).forEach((key) => (values[key] = typeof values[key] === "string" ? values[key].trim() : values[key]));
      UI.clearErrors(form);
      try {
        const errors = onSubmit(values) || {};
        if (Object.keys(errors).length) {
          UI.showErrors(form, errors);
          return;
        }
        modal.hide();
      } catch (error) {
        UI.toast(error.message || "Er ging iets mis. Probeer opnieuw.", "danger");
      }
    };

    modalElement.addEventListener("shown.bs.modal", () => form.querySelector("input:not([type=hidden]):not([type=radio]), select")?.focus(), { once: true });
    if (onReady) onReady(form);
    modal.show();
  },

  clearErrors(form) {
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    form.querySelectorAll(".invalid-feedback").forEach((el) => {
      el.textContent = "";
      el.style.display = "";
    });
  },

  showErrors(form, errors) {
    Object.entries(errors).forEach(([field, message]) => {
      const input = form.querySelector(`[name="${field}"]`);
      const feedback = form.querySelector(`[data-error-for="${field}"]`);
      if (input) input.classList.add("is-invalid");
      if (feedback) {
        feedback.textContent = message;
        feedback.style.display = "block";
      }
    });
    form.querySelector(".is-invalid")?.focus();
  },

  /* ---------- Formuliervelden (minder herhaling in HTML) ---------- */

  field({ name, label, type = "text", value = "", options = null, col = 12, attrs = "", help = "" }) {
    const id = `f-${name}`;
    const safeValue = Utils.escapeHtml(value);
    let control;
    if (options) {
      const optionHtml = options
        .map((o) => `<option value="${Utils.escapeHtml(o.value)}" ${String(o.value) === String(value) ? "selected" : ""}>${Utils.escapeHtml(o.label)}</option>`)
        .join("");
      control = `<select class="form-select" id="${id}" name="${name}" ${attrs}>${optionHtml}</select>`;
    } else if (type === "textarea") {
      control = `<textarea class="form-control" id="${id}" name="${name}" rows="2" ${attrs}>${safeValue}</textarea>`;
    } else if (type === "color") {
      control = `<input type="color" class="form-control form-control-color w-100" id="${id}" name="${name}" value="${safeValue}" ${attrs}>`;
    } else {
      control = `<input type="${type}" class="form-control" id="${id}" name="${name}" value="${safeValue}" ${attrs}>`;
    }
    return `
      <div class="col-12 col-md-${col}">
        <label class="form-label" for="${id}">${label}</label>
        ${control}
        ${help ? `<div class="form-text">${help}</div>` : ""}
        <div class="invalid-feedback" data-error-for="${name}"></div>
      </div>`;
  },

  options(list, placeholder) {
    const items = list.map((item) => ({ value: item.id, label: item.name }));
    return placeholder ? [{ value: "", label: placeholder }, ...items] : items;
  },

  /* ---------- Kleine bouwstenen ---------- */

  progress(percent, tone = "") {
    const width = Math.min(100, Math.max(0, percent));
    return `<div class="progress-mv" role="progressbar" aria-valuenow="${Math.round(percent)}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-mv-bar ${tone}" data-width="${width}"></div>
            </div>`;
  },

  badge(label, tone = "") {
    return `<span class="badge-mv ${tone}">${Utils.escapeHtml(label)}</span>`;
  },

  categoryChip(categoryId) {
    const category = Store.get("categories", categoryId);
    if (!category) return `<span class="cat-chip text-muted-mv">—</span>`;
    return `<span class="cat-chip"><span class="cat-dot" style="background:${category.color}"></span>${Utils.escapeHtml(category.name)}</span>`;
  },

  categoryIcon(categoryId) {
    const category = Store.get("categories", categoryId);
    const color = category?.color || "#8A9488";
    const icon = category?.icon || "bi-arrow-left-right";
    return `<span class="cat-icon" style="background:${color}"><i class="bi ${icon}"></i></span>`;
  },

  trend(change, inverse = false) {
    if (change === null || !Number.isFinite(change)) return `<span class="trend neutral">Geen vergelijking</span>`;
    const good = inverse ? change <= 0 : change >= 0;
    const arrow = change >= 0 ? "bi-arrow-up-right" : "bi-arrow-down-right";
    return `<span class="trend ${good ? "up" : "down"}"><i class="bi ${arrow}"></i> ${Math.abs(change).toFixed(1).replace(".", ",")}% <span class="text-muted-mv fw-normal">t.o.v. vorige maand</span></span>`;
  },

  emptyState(title, text, actionHtml = "") {
    return `<div class="empty-state"><div class="empty-title">${title}</div><p>${text}</p>${actionHtml}</div>`;
  },

  /* ---------- Animaties na renderen ---------- */

  animate(root) {
    // Voortgangsbalken van 0 naar hun breedte laten groeien
    requestAnimationFrame(() => {
      root.querySelectorAll(".progress-mv-bar[data-width]").forEach((bar) => (bar.style.width = bar.dataset.width + "%"));
    });
    // Getallen optellen
    root.querySelectorAll("[data-count]").forEach((el) => UI.countUp(el, Number(el.dataset.count)));
  },

  countUp(element, target) {
    if (Utils.prefersReducedMotion()) {
      element.textContent = Utils.formatEUR(target);
      return;
    }
    const duration = 650;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out
      element.textContent = Utils.formatEUR(target * eased);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  /* ---------- Cashflow-grafiek (eigen SVG, geen extra bibliotheek) ---------- */

  cashflowChart(container, points) {
    const width = 720;
    const height = 260;
    const pad = { top: 16, right: 12, bottom: 28, left: 56 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;

    const maxValue = Math.max(1, ...points.map((p) => Math.max(p.income, p.expense)));
    const minNet = Math.min(0, ...points.map((p) => p.net));
    const top = UI.niceNumber(maxValue);
    const bottom = minNet < 0 ? -UI.niceNumber(Math.abs(minNet)) : 0;
    const y = (value) => pad.top + ((top - value) / (top - bottom)) * innerH;

    const slot = innerW / points.length;
    const barW = Math.max(2, Math.min(18, slot * 0.32));
    const showEvery = points.length > 14 ? Math.ceil(points.length / 8) : 1;

    let grid = "";
    const ticks = 5;
    for (let i = 0; i <= ticks; i++) {
      const value = bottom + ((top - bottom) / ticks) * i;
      const yy = y(value);
      grid += `<line x1="${pad.left}" x2="${width - pad.right}" y1="${yy}" y2="${yy}" stroke="#E1E7DE" stroke-dasharray="${value === 0 ? "" : "3 4"}"/>
               <text x="${pad.left - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#778178">${UI.shortEUR(value)}</text>`;
    }

    let bars = "";
    let linePoints = "";
    points.forEach((p, i) => {
      const cx = pad.left + slot * i + slot / 2;
      const zero = y(0);
      bars += `<g class="chart-group" data-index="${i}">
          <rect x="${pad.left + slot * i}" y="${pad.top}" width="${slot}" height="${innerH}" fill="transparent"/>
          <rect class="chart-bar" x="${cx - barW - 1}" y="${y(p.income)}" width="${barW}" height="${Math.max(0, zero - y(p.income))}" rx="3" fill="#285B42"/>
          <rect class="chart-bar" x="${cx + 1}" y="${y(p.expense)}" width="${barW}" height="${Math.max(0, zero - y(p.expense))}" rx="3" fill="#C4E66A"/>
          ${i % showEvery === 0 ? `<text x="${cx}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#778178">${Utils.escapeHtml(p.label)}</text>` : ""}
        </g>`;
      linePoints += `${cx},${y(p.net)} `;
    });

    container.innerHTML = `
      <div class="chart-wrap">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Inkomsten, uitgaven en netto cashflow">
          ${grid}
          ${bars}
          <polyline class="chart-line" points="${linePoints.trim()}" fill="none" stroke="#19231D" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
          ${points.map((p, i) => `<circle cx="${pad.left + slot * i + slot / 2}" cy="${y(p.net)}" r="3" fill="#19231D"/>`).join("")}
        </svg>
        <div class="chart-tooltip"></div>
      </div>`;

    // Lijn tekenen als entree-animatie
    const line = container.querySelector(".chart-line");
    if (line && !Utils.prefersReducedMotion() && line.getTotalLength) {
      const length = line.getTotalLength();
      line.style.strokeDasharray = length;
      line.style.strokeDashoffset = length;
      line.getBoundingClientRect();
      line.style.transition = "stroke-dashoffset 900ms cubic-bezier(0.22,0.61,0.36,1)";
      line.style.strokeDashoffset = 0;
    }

    // Tooltip bij hover / tik
    const tooltip = container.querySelector(".chart-tooltip");
    const svg = container.querySelector("svg");
    container.querySelectorAll(".chart-group").forEach((group) => {
      const show = () => {
        const p = points[group.dataset.index];
        const rect = group.firstElementChild.getBoundingClientRect();
        const box = container.getBoundingClientRect();
        tooltip.innerHTML = `<strong>${Utils.escapeHtml(p.label)}</strong><br>Inkomsten: ${Utils.formatEUR(p.income)}<br>Uitgaven: ${Utils.formatEUR(p.expense)}<br>Netto: ${Utils.formatSigned(p.net)}`;
        tooltip.style.left = rect.left - box.left + rect.width / 2 + "px";
        tooltip.style.top = svg.getBoundingClientRect().top - box.top + 40 + "px";
        tooltip.classList.add("show");
      };
      group.addEventListener("mouseenter", show);
      group.addEventListener("click", show);
      group.addEventListener("mouseleave", () => tooltip.classList.remove("show"));
    });
  },

  niceNumber(value) {
    const exponent = Math.pow(10, Math.floor(Math.log10(value)));
    const fraction = value / exponent;
    const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
    return nice * exponent;
  },

  shortEUR(value) {
    const abs = Math.abs(value);
    const text = abs >= 1000 ? (abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1).replace(".", ",") + "k" : Math.round(abs);
    return (value < 0 ? "−€" : "€") + text;
  },

  /* ---------- CSV-export ---------- */

  downloadCSV(filename, rows) {
    // Puntkomma als scheidingsteken: opent correct in Excel (Belgische instellingen)
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  },
};

// Register van alle pagina's (elk bestand in js/pages voegt zichzelf toe)
const Pages = {};
