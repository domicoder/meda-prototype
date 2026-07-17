window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.mentorRequests = function mentorRequestsPage(ctx) {
  const C = Meda.Components;
  const tab = ctx.query.tab || "pendientes";
  const all = Meda.State.mentorRequests();
  const sys = C.systemStateOrNull();

  const groups = {
    pendientes: all.filter((r) => r.status === "pendiente"),
    aceptadas: all.filter((r) => r.status === "aceptada"),
    rechazadas: all.filter((r) => r.status === "rechazada"),
  };

  function renderGroup(items) {
    if (!items.length) {
      return C.statePanel({
        type: "empty",
        title: "No hay solicitudes en esta pestaña",
        description: "Cambia de pestaña o espera nuevas solicitudes de aprendices.",
      });
    }
    return `<div class="grid grid--2">${items
      .map((r) => {
        const subject = Meda.State.getSubject(r.subjectId);
        return `
        <article class="card">
          <div class="card__header">
            <div>
              <h3 class="card__title">${C.escapeHtml(r.learnerCode)}</h3>
              <p class="card__meta">${C.escapeHtml(subject?.name || "")}</p>
            </div>
            ${C.statusBadge(r.status)}
          </div>
          <p class="text-sm">${C.escapeHtml(r.topic)}</p>
          <p class="card__meta">${C.escapeHtml(Meda.State.modalityLabel(r.modality))} · ${C.escapeHtml(Meda.State.formatDisplayDate(r.date))} · ${C.escapeHtml(r.time)}</p>
          <div class="card__footer">
            <a class="btn btn--primary" href="#/mentor/solicitudes/${r.id}">Ver solicitud</a>
          </div>
        </article>`;
      })
      .join("")}</div>`;
  }

  return {
    title: "Solicitudes",
    html: `
      <div class="page page--wide">
        <header class="page__header">
          <h1>Solicitudes</h1>
          <p class="page__lead">Revisa, acepta o rechaza pedidos de mentoría.</p>
        </header>
        ${
          sys ||
          `<div data-tabs>
            <div class="tabs" role="tablist" aria-label="Solicitudes por estado">
              <button type="button" class="tabs__btn" role="tab" data-tab="panel-pendientes" aria-controls="panel-pendientes" aria-selected="${tab === "pendientes"}">Pendientes</button>
              <button type="button" class="tabs__btn" role="tab" data-tab="panel-aceptadas" aria-controls="panel-aceptadas" aria-selected="${tab === "aceptadas"}">Aceptadas</button>
              <button type="button" class="tabs__btn" role="tab" data-tab="panel-rechazadas" aria-controls="panel-rechazadas" aria-selected="${tab === "rechazadas"}">Rechazadas</button>
            </div>
            <div class="tabs__panel" role="tabpanel" id="panel-pendientes" data-panel="panel-pendientes" ${tab !== "pendientes" ? "hidden" : ""}>${renderGroup(groups.pendientes)}</div>
            <div class="tabs__panel" role="tabpanel" id="panel-aceptadas" data-panel="panel-aceptadas" ${tab !== "aceptadas" ? "hidden" : ""}>${renderGroup(groups.aceptadas)}</div>
            <div class="tabs__panel" role="tabpanel" id="panel-rechazadas" data-panel="panel-rechazadas" ${tab !== "rechazadas" ? "hidden" : ""}>${renderGroup(groups.rechazadas)}</div>
          </div>`
        }
        ${C.demoPanelHtml()}
      </div>`,
    bind(root) {
      C.bindDemoControls(root);
      const wrap = root.querySelector("[data-tabs]");
      if (wrap) Meda.A11y.bindTabs(wrap);
    },
  };
};
