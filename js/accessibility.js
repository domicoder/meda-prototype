window.Meda = window.Meda || {};

(function () {
  let activeModal = null;
  let previouslyFocused = null;

  function announce(message) {
    const region = document.getElementById("live-region");
    if (!region) return;
    region.textContent = "";
    window.setTimeout(() => {
      region.textContent = message;
    }, 50);
  }

  function showToast(message, type) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = `toast${type === "success" ? " toast--success" : type === "error" ? " toast--error" : ""}`;
    toast.setAttribute("role", "status");
    toast.textContent = message;
    region.appendChild(toast);
    announce(message);
    window.setTimeout(() => {
      toast.remove();
    }, 4200);
  }

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true");
  }

  function openModal(options) {
    closeModal(true);
    previouslyFocused = document.activeElement;
    const root = document.getElementById("modal-root");
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.setAttribute("role", "presentation");

    const dialog = document.createElement("div");
    dialog.className = "modal";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "modal-title");
    if (options.describedBy) {
      dialog.setAttribute("aria-describedby", options.describedBy);
    }

    dialog.innerHTML = `
      <div class="modal__header">
        <h2 class="modal__title" id="modal-title">${options.title}</h2>
        <button type="button" class="btn btn--ghost btn--icon" data-modal-close aria-label="Cerrar diálogo">
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div class="modal__body" id="modal-desc">${options.body}</div>
      <div class="modal__footer">${options.footer || ""}</div>
    `;

    backdrop.appendChild(dialog);
    root.appendChild(backdrop);
    activeModal = { backdrop, dialog, onClose: options.onClose };

    const focusables = getFocusable(dialog);
    const first = focusables[0] || dialog;
    first.focus();

    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key !== "Tab") return;
      const list = getFocusable(dialog);
      if (!list.length) return;
      const firstEl = list[0];
      const lastEl = list[list.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }

    function onBackdropClick(e) {
      if (e.target === backdrop) closeModal();
    }

    backdrop.addEventListener("click", onBackdropClick);
    dialog.addEventListener("keydown", onKey);
    dialog.querySelectorAll("[data-modal-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal());
    });

    if (options.onMount) options.onMount(dialog, closeModal);

    return { dialog, close: closeModal };
  }

  function closeModal(silent) {
    const root = document.getElementById("modal-root");
    if (!root) return;
    root.innerHTML = "";
    if (activeModal && activeModal.onClose && !silent) {
      try {
        activeModal.onClose();
      } catch (e) {
        /* ignore */
      }
    }
    activeModal = null;
    if (previouslyFocused && typeof previouslyFocused.focus === "function") {
      previouslyFocused.focus();
    }
    previouslyFocused = null;
  }

  function confirmDialog({ title, body, confirmLabel, cancelLabel, danger }) {
    return new Promise((resolve) => {
      openModal({
        title,
        body: `<p id="modal-desc">${body}</p>`,
        describedBy: "modal-desc",
        footer: `
          <button type="button" class="btn btn--ghost" data-modal-cancel>${cancelLabel || "Cancelar"}</button>
          <button type="button" class="btn ${danger ? "btn--danger" : "btn--primary"}" data-modal-confirm>${confirmLabel || "Confirmar"}</button>
        `,
        onMount(dialog, close) {
          dialog.querySelector("[data-modal-cancel]").addEventListener("click", () => {
            resolve(false);
            close();
          });
          dialog.querySelector("[data-modal-confirm]").addEventListener("click", () => {
            resolve(true);
            close();
          });
        },
        onClose() {
          resolve(false);
        },
      });
    });
  }

  function focusFirstError(container) {
    const invalid = container.querySelector('[aria-invalid="true"]');
    if (invalid) {
      invalid.focus();
      return true;
    }
    const err = container.querySelector(".field__error");
    if (err) {
      const field = err.closest(".field");
      const input = field && field.querySelector("input, select, textarea, button");
      if (input) input.focus();
      return true;
    }
    return false;
  }

  function bindAccordion(root) {
    root.querySelectorAll(".accordion__trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        const panelId = btn.getAttribute("aria-controls");
        const panel = document.getElementById(panelId);
        btn.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (panel) panel.hidden = expanded;
      });
    });
  }

  function bindTabs(root, onChange) {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));

    function activate(id, focusTab) {
      tabs.forEach((tab) => {
        const selected = tab.getAttribute("aria-controls") === id || tab.dataset.tab === id;
        tab.setAttribute("aria-selected", selected ? "true" : "false");
        tab.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => {
        const match = panel.id === id || panel.dataset.panel === id;
        panel.hidden = !match;
      });
      if (focusTab) {
        const t = tabs.find((tab) => tab.dataset.tab === id || tab.getAttribute("aria-controls") === id);
        if (t) t.focus();
      }
      if (onChange) onChange(id);
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab.dataset.tab, false));
      tab.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          activate(next.dataset.tab, true);
        }
      });
    });

    const initial = tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
    if (initial) activate(initial.dataset.tab, false);
  }

  Meda.A11y = {
    announce,
    showToast,
    openModal,
    closeModal,
    confirmDialog,
    focusFirstError,
    bindAccordion,
    bindTabs,
    getFocusable,
  };
})();
