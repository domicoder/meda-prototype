window.Meda = window.Meda || {};

(function () {
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function icon(name) {
    const icons = {
      home: '<svg class="bottom-nav__icon sidebar-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5z"/></svg>',
      book: '<svg class="bottom-nav__icon sidebar-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h11v18H6a2 2 0 0 1-2-2V5z"/><path d="M17 3v18"/></svg>',
      calendar: '<svg class="bottom-nav__icon sidebar-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
      help: '<svg class="bottom-nav__icon sidebar-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.5 1-1.5 2.2v.5"/><circle cx="12" cy="17" r="0.8" fill="currentColor"/></svg>',
      user: '<svg class="bottom-nav__icon sidebar-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
      inbox: '<svg class="bottom-nav__icon sidebar-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 13h4l2 3h4l2-3h4v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5z"/><path d="M4 13V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6"/></svg>',
      clock: '<svg class="bottom-nav__icon sidebar-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
      check: '<svg class="badge__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg>',
      warn: '<svg class="badge__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4 21 19H3L12 4z"/><path d="M12 10v4M12 16.5v.5"/></svg>',
      x: '<svg class="badge__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
      search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
      chevron: '<svg class="accordion__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg>',
      empty: '<svg class="state-panel__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/></svg>',
      offline: '<svg class="state-panel__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 9c5-4 15-4 20 0M5 12.5c3.5-2.8 10.5-2.8 14 0M8.5 16a5.5 5.5 0 0 1 7 0"/><path d="m3 3 18 18"/></svg>',
      error: '<svg class="state-panel__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>',
    };
    return icons[name] || "";
  }

  function statusBadge(status) {
    const label = Meda.State.statusLabel(status);
    const map = {
      pendiente: { cls: "badge--warning", ic: "warn" },
      aceptada: { cls: "badge--success", ic: "check" },
      rechazada: { cls: "badge--danger", ic: "x" },
      cancelada: { cls: "badge--neutral", ic: "x" },
      completada: { cls: "badge--info", ic: "check" },
    };
    const conf = map[status] || { cls: "badge--neutral", ic: "warn" };
    return `<span class="badge ${conf.cls}"><span class="sr-only">Estado: </span>${icon(conf.ic)} ${escapeHtml(label)}</span>`;
  }

  function avatar(initials, size) {
    const cls = size === "lg" ? "avatar avatar--lg" : size === "sm" ? "avatar avatar--sm" : "avatar";
    return `<span class="${cls}" aria-hidden="true">${escapeHtml(initials)}</span>`;
  }

  function alertBox(type, title, body) {
    return `
      <div class="alert alert--${type}" role="status">
        <div>
          ${title ? `<div class="alert__title">${escapeHtml(title)}</div>` : ""}
          <div class="alert__body">${body}</div>
        </div>
      </div>`;
  }

  function statePanel({ type, title, description, actionHtml }) {
    const ic =
      type === "offline"
        ? "offline"
        : type === "error"
          ? "error"
          : "empty";
    return `
      <div class="state-panel" role="status">
        ${icon(ic)}
        <h2 class="state-panel__title">${escapeHtml(title)}</h2>
        <p class="state-panel__desc">${escapeHtml(description)}</p>
        ${actionHtml || ""}
      </div>`;
  }

  function systemStateOrNull(listFallback) {
    const demo = Meda.State.getState().demo;
    if (demo.offline || Meda.State.getState().ui.connection === "offline") {
      return statePanel({
        type: "offline",
        title: "Sin conexión",
        description:
          "No hay conexión simulada. Revisa tu red o desactiva el modo demostración «Sin conexión».",
        actionHtml:
          '<button type="button" class="btn btn--secondary" data-demo-clear>Reintentar</button>',
      });
    }
    if (demo.error) {
      return statePanel({
        type: "error",
        title: "No se pudo cargar la información",
        description:
          "Ocurrió un error simulado al obtener los datos. Puedes reintentar o desactivar el modo demostración.",
        actionHtml:
          '<button type="button" class="btn btn--secondary" data-demo-clear>Reintentar</button>',
      });
    }
    if (demo.loading) {
      return `
        <div class="stack" aria-busy="true" aria-live="polite">
          <p class="sr-only">Cargando contenido…</p>
          <div class="skeleton skeleton--card"></div>
          <div class="skeleton skeleton--card"></div>
        </div>`;
    }
    return listFallback || null;
  }

  function field({
    id,
    label,
    type = "text",
    value = "",
    hint,
    error,
    required,
    options,
    rows,
    maxLength,
    min,
    disabled,
    placeholder,
  }) {
    const described = [];
    if (hint) described.push(`${id}-hint`);
    if (error) described.push(`${id}-error`);
    if (maxLength && type !== "select") described.push(`${id}-counter`);
    const describedBy = described.length ? `aria-describedby="${described.join(" ")}"` : "";
    const invalid = error ? 'aria-invalid="true"' : 'aria-invalid="false"';
    const req = required ? "required" : "";
    let control = "";

    if (type === "select") {
      control = `<select class="select" id="${id}" name="${id}" ${describedBy} ${invalid} ${req} ${disabled ? "disabled" : ""}>
        ${(options || [])
          .map(
            (o) =>
              `<option value="${escapeHtml(o.value)}" ${String(o.value) === String(value) ? "selected" : ""}>${escapeHtml(o.label)}</option>`
          )
          .join("")}
      </select>`;
    } else if (type === "textarea") {
      control = `<textarea class="textarea" id="${id}" name="${id}" rows="${rows || 4}" ${describedBy} ${invalid} ${req} ${maxLength ? `maxlength="${maxLength}"` : ""} ${disabled ? "disabled" : ""} placeholder="${escapeHtml(placeholder || "")}">${escapeHtml(value)}</textarea>`;
    } else {
      control = `<input class="input" type="${type}" id="${id}" name="${id}" value="${escapeHtml(value)}" ${describedBy} ${invalid} ${req} ${maxLength ? `maxlength="${maxLength}"` : ""} ${min ? `min="${min}"` : ""} ${disabled ? "disabled" : ""} placeholder="${escapeHtml(placeholder || "")}" />`;
    }

    return `
      <div class="field">
        <label class="field__label" for="${id}">${escapeHtml(label)}${required ? ' <span aria-hidden="true">*</span>' : ""}</label>
        ${control}
        ${hint ? `<p class="field__hint" id="${id}-hint">${escapeHtml(hint)}</p>` : ""}
        ${maxLength && type !== "select" ? `<p class="field__counter" id="${id}-counter"><span data-counter-for="${id}">${String(value || "").length}</span> / ${maxLength}</p>` : ""}
        ${error ? `<p class="field__error" id="${id}-error" role="alert">${escapeHtml(error)}</p>` : ""}
      </div>`;
  }

  function subjectCard(subject) {
    const count = Meda.State.mentorCountForSubject(subject.id);
    const mods = subject.modalities.map(Meda.State.modalityLabel).join(" · ");
    return `
      <article class="card subject-card">
        <div class="card__header">
          <div>
            <h3 class="card__title">${escapeHtml(subject.name)}</h3>
            <p class="card__meta">${escapeHtml(subject.description)}</p>
          </div>
        </div>
        <div class="tag-list">
          <span class="tag">${count} mentor${count === 1 ? "" : "es"} disponible${count === 1 ? "" : "s"}</span>
          <span class="tag">${escapeHtml(mods)}</span>
        </div>
        <div class="card__footer">
          <a class="btn btn--primary" href="#/materias/${escapeHtml(subject.id)}/mentores">Ver mentores</a>
        </div>
      </article>`;
  }

  function mentorCard(mentor, subjectId) {
    const next = Meda.State.nextAvailableSlot(mentor.id);
    const mods = mentor.modalities.map(Meda.State.modalityLabel).join(" · ");
    const subjects = mentor.subjects
      .map((id) => Meda.State.getSubject(id)?.name)
      .filter(Boolean)
      .join(", ");
    return `
      <article class="card mentor-card">
        <div class="mentor-card__top">
          ${avatar(mentor.initials)}
          <div>
            <h3 class="card__title">${escapeHtml(mentor.code)}</h3>
            ${mentor.validated ? `<span class="badge badge--success">${icon("check")} Mentor validado</span>` : ""}
            <p class="card__meta mt-2">${escapeHtml(subjects)}</p>
          </div>
        </div>
        <p class="text-sm">${escapeHtml(mentor.description)}</p>
        <div class="tag-list">
          <span class="tag">${escapeHtml(mods)}</span>
          <span class="tag">Próximo: ${next ? escapeHtml(next.label) : "Sin disponibilidad"}</span>
        </div>
        <div class="card__footer">
          <a class="btn btn--primary" href="#/mentores/${escapeHtml(mentor.id)}${subjectId ? `?materia=${escapeHtml(subjectId)}` : ""}">Ver perfil</a>
        </div>
      </article>`;
  }

  function sessionCard(item, href) {
    const subject = Meda.State.getSubject(item.subjectId);
    const mentor = Meda.State.getMentor(item.mentorId);
    return `
      <article class="card session-card">
        <div class="card__header">
          <div>
            <h3 class="card__title">${escapeHtml(subject?.name || "Materia")}</h3>
            <p class="card__meta">${escapeHtml(mentor?.code || item.learnerCode || "")} · ${escapeHtml(Meda.State.modalityLabel(item.modality))}</p>
          </div>
          ${statusBadge(item.status)}
        </div>
        <p class="text-sm">${escapeHtml(item.topic)}</p>
        <p class="card__meta">${escapeHtml(Meda.State.formatDisplayDate(item.date))} · ${escapeHtml(item.time)} · ${item.duration} min</p>
        <div class="card__footer">
          <a class="btn btn--secondary" href="${href}">Ver detalle</a>
        </div>
      </article>`;
  }

  function navItems(role, currentPath) {
    const learner = [
      { href: "#/inicio", label: "Inicio", icon: "home", match: /^\/inicio/ },
      { href: "#/materias", label: "Materias", icon: "book", match: /^\/materias|^\/mentores|^\/solicitar|^\/solicitud/ },
      { href: "#/mis-mentorias", label: "Mentorías", icon: "calendar", match: /^\/mis-mentorias/ },
      { href: "#/ayuda", label: "Ayuda", icon: "help", match: /^\/ayuda/ },
      { href: "#/perfil", label: "Perfil", icon: "user", match: /^\/perfil/ },
    ];
    const mentor = [
      { href: "#/mentor/inicio", label: "Inicio", icon: "home", match: /^\/mentor\/inicio/ },
      { href: "#/mentor/solicitudes", label: "Solicitudes", icon: "inbox", match: /^\/mentor\/solicitudes/ },
      { href: "#/mentor/agenda", label: "Agenda", icon: "calendar", match: /^\/mentor\/agenda/ },
      { href: "#/mentor/disponibilidad", label: "Disponibilidad", icon: "clock", match: /^\/mentor\/disponibilidad/ },
      { href: "#/perfil", label: "Perfil", icon: "user", match: /^\/perfil/ },
    ];
    const items = role === "mentor" ? mentor : learner;
    return items
      .map((item) => {
        const active = item.match.test(currentPath);
        return `
          <a class="BOTTOM_OR_SIDE" href="${item.href}" ${active ? 'aria-current="page"' : ""}>
            ${icon(item.icon)}
            <span class="sidebar-nav__label">${item.label}</span>
          </a>`;
      })
      .join("");
  }

  function renderAuthLayout(content, path) {
    const s = Meda.State.getState();
    const role = s.session.role;
    const side = navItems(role, path).replace(/BOTTOM_OR_SIDE/g, "sidebar-nav__item");
    const bottom = navItems(role, path).replace(/BOTTOM_OR_SIDE/g, "bottom-nav__item");
    return `
      <div class="app-shell app-shell--auth">
        <header class="app-header">
          <a class="app-header__brand" href="${role === "mentor" ? "#/mentor/inicio" : "#/inicio"}">
            <span class="app-header__logo" aria-hidden="true">M</span>
            <span>MEDA</span>
          </a>
          <div class="app-header__meta">
            <span>${escapeHtml(s.session.userCode)}</span>
            <span class="badge badge--info">${role === "mentor" ? "Mentor" : "Aprendiz"}</span>
          </div>
        </header>
        <div class="app-body">
          <nav class="app-sidebar" aria-label="Navegación principal">
            <div class="sidebar-nav">${side}</div>
          </nav>
          <main class="app-main" id="contenido-principal" tabindex="-1">
            ${content}
          </main>
        </div>
        <nav class="bottom-nav" aria-label="Navegación principal móvil">${bottom}</nav>
      </div>`;
  }

  function renderPublicLayout(content, path) {
    const currentPath = path || Meda.Router?.parseHash?.().path || "";
    const isHome = currentPath === "/acceso" || currentPath === "";
    const isHelp = currentPath === "/ayuda" || currentPath.startsWith("/ayuda");

    return `
      <div class="public-layout">
        <header class="app-header">
          <a class="app-header__brand" href="#/acceso">
            <span class="app-header__logo" aria-hidden="true">M</span>
            <span>MEDA</span>
          </a>
          <nav class="app-header__nav" aria-label="Navegación pública">
            <a
              class="btn btn--ghost btn--sm"
              href="#/acceso"
              ${isHome ? 'aria-current="page"' : ""}
            >Inicio</a>
            <a
              class="btn btn--ghost btn--sm"
              href="#/ayuda"
              ${isHelp ? 'aria-current="page"' : ""}
            >Ayuda</a>
          </nav>
        </header>
        <main class="public-layout__main" id="contenido-principal" tabindex="-1">
          ${content}
        </main>
        <footer class="public-footer">
          <p>UNICDA — MEDA · Mentorías Estudiantiles de Apoyo Académico.</p>
        </footer>
      </div>`;
  }

  function demoPanelHtml() {
    const d = Meda.State.getState().demo;
    return `
      <details class="demo-panel">
        <summary class="demo-panel__title">Modo demostración</summary>
        <p class="text-sm text-muted mb-4">Simula estados del sistema para evaluación de usabilidad. No afecta a un servidor real.</p>
        <div class="demo-panel__controls">
          <button type="button" class="btn btn--sm ${d.loading ? "btn--primary" : "btn--secondary"}" data-demo="loading">Carga</button>
          <button type="button" class="btn btn--sm ${d.error ? "btn--primary" : "btn--secondary"}" data-demo="error">Error</button>
          <button type="button" class="btn btn--sm ${d.offline ? "btn--primary" : "btn--secondary"}" data-demo="offline">Sin conexión</button>
          <button type="button" class="btn btn--sm ${d.emptyLists ? "btn--primary" : "btn--secondary"}" data-demo="emptyLists">Lista vacía</button>
          <button type="button" class="btn btn--sm btn--ghost" data-demo-clear>Limpiar</button>
        </div>
      </details>`;
  }

  function bindDemoControls(root) {
    root.querySelectorAll("[data-demo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-demo");
        const current = Meda.State.getState().demo[key];
        Meda.State.clearDemoFlags();
        if (!current) Meda.State.setDemoFlag(key, true);
        Meda.Router.refresh();
      });
    });
    root.querySelectorAll("[data-demo-clear]").forEach((btn) => {
      btn.addEventListener("click", () => {
        Meda.State.clearDemoFlags();
        Meda.A11y.showToast("Estados de demostración desactivados", "success");
        Meda.Router.refresh();
      });
    });
  }

  function bindCounters(root) {
    root.querySelectorAll("[data-counter-for]").forEach((el) => {
      const id = el.getAttribute("data-counter-for");
      const input = root.querySelector(`#${id}`);
      if (!input) return;
      const update = () => {
        el.textContent = String(input.value.length);
      };
      input.addEventListener("input", update);
      update();
    });
  }

  Meda.Components = {
    escapeHtml,
    icon,
    statusBadge,
    avatar,
    alertBox,
    statePanel,
    systemStateOrNull,
    field,
    subjectCard,
    mentorCard,
    sessionCard,
    renderAuthLayout,
    renderPublicLayout,
    demoPanelHtml,
    bindDemoControls,
    bindCounters,
  };
})();
