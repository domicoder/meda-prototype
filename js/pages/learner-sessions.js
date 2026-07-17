window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.learnerSessions = function learnerSessionsPage(ctx) {
  const C = Meda.Components;
  const tab = ctx.query.tab || "proximas";
  const sys = C.systemStateOrNull();

  const requests = Meda.State.learnerRequests();
  const sessions = Meda.State.learnerSessions();

  const proximas = sessions.filter((s) => s.status === "aceptada");
  const pendientes = requests.filter((r) => r.status === "pendiente");

  // Evitar duplicados: si ya existe una mentoría vinculada a una solicitud,
  // mostrar solo la mentoría (no la solicitud origen).
  const pastSessions = sessions.filter((s) =>
    ["completada", "cancelada", "rechazada"].includes(s.status)
  );
  const linkedRequestIds = new Set(
    sessions.map((s) => s.requestId).filter(Boolean)
  );
  const pastRequestsOnly = requests.filter(
    (r) =>
      ["rechazada", "cancelada", "completada"].includes(r.status) &&
      !linkedRequestIds.has(r.id)
  );
  const anteriores = [...pastSessions, ...pastRequestsOnly].sort((a, b) =>
    (b.date + b.time).localeCompare(a.date + a.time)
  );

  function listFor(items, type) {
    if (!items.length) {
      const messages = {
        proximas: {
          title: "Aún no tienes mentorías programadas",
          desc: "Cuando acepten una solicitud, aparecerá aquí.",
        },
        pendientes: {
          title: "No hay solicitudes pendientes",
          desc: "Las solicitudes en espera de respuesta se listan en esta pestaña.",
        },
        anteriores: {
          title: "No hay mentorías anteriores",
          desc: "Aquí verás sesiones completadas, canceladas o rechazadas.",
        },
      };
      const m = messages[type];
      return C.statePanel({
        type: "empty",
        title: m.title,
        description: m.desc,
        actionHtml:
          type === "proximas"
            ? '<a class="btn btn--primary" href="#/materias">Explorar materias</a>'
            : "",
      });
    }
    return `<div class="grid grid--2">${items
      .map((item) => {
        const isSession = String(item.id).startsWith("mentoria");
        const href = isSession
          ? `#/mis-mentorias/${item.id}`
          : `#/mis-mentorias?tab=pendientes&focus=${item.id}`;
        return C.sessionCard(item, isSession ? href : `#/mis-mentorias/${item.id}`);
      })
      .join("")}</div>`;
  }

  // For pending requests without session, link to a pseudo detail via request id page
  // We'll handle request detail in session detail by also looking up requests

  const panels = {
    proximas: listFor(proximas, "proximas"),
    pendientes: listFor(
      pendientes.map((r) => r),
      "pendientes"
    ),
    anteriores: listFor(anteriores, "anteriores"),
  };

  // Fix pending cards to open request-aware detail
  const pendingHtml = !pendientes.length
    ? panels.pendientes
    : `<div class="grid grid--2">${pendientes
        .map((item) => {
          const subject = Meda.State.getSubject(item.subjectId);
          const mentor = Meda.State.getMentor(item.mentorId);
          return `
          <article class="card session-card">
            <div class="card__header">
              <div>
                <h3 class="card__title">${C.escapeHtml(subject?.name || "")}</h3>
                <p class="card__meta">${C.escapeHtml(mentor?.code || "")} · ${C.escapeHtml(Meda.State.modalityLabel(item.modality))}</p>
              </div>
              ${C.statusBadge(item.status)}
            </div>
            <p class="text-sm">${C.escapeHtml(item.topic)}</p>
            <p class="card__meta">${C.escapeHtml(Meda.State.formatDisplayDate(item.date))} · ${C.escapeHtml(item.time)}</p>
            <div class="card__footer">
              <a class="btn btn--secondary" href="#/mis-mentorias/${C.escapeHtml(item.id)}">Ver detalle</a>
            </div>
          </article>`;
        })
        .join("")}</div>`;

  return {
    title: "Mis mentorías",
    html: `
      <div class="page page--wide">
        <header class="page__header">
          <h1>Mis mentorías</h1>
          <p class="page__lead">Consulta próximas sesiones, solicitudes pendientes e historial.</p>
        </header>
        ${
          sys ||
          `
        <div data-tabs>
          <div class="tabs" role="tablist" aria-label="Estado de mentorías">
            <button type="button" class="tabs__btn" role="tab" id="tab-proximas" data-tab="panel-proximas" aria-controls="panel-proximas" aria-selected="${tab === "proximas"}">Próximas</button>
            <button type="button" class="tabs__btn" role="tab" id="tab-pendientes" data-tab="panel-pendientes" aria-controls="panel-pendientes" aria-selected="${tab === "pendientes"}">Pendientes</button>
            <button type="button" class="tabs__btn" role="tab" id="tab-anteriores" data-tab="panel-anteriores" aria-controls="panel-anteriores" aria-selected="${tab === "anteriores"}">Anteriores</button>
          </div>
          <div class="tabs__panel" role="tabpanel" id="panel-proximas" data-panel="panel-proximas" ${tab !== "proximas" ? "hidden" : ""} aria-labelledby="tab-proximas">${panels.proximas}</div>
          <div class="tabs__panel" role="tabpanel" id="panel-pendientes" data-panel="panel-pendientes" ${tab !== "pendientes" ? "hidden" : ""} aria-labelledby="tab-pendientes">${pendingHtml}</div>
          <div class="tabs__panel" role="tabpanel" id="panel-anteriores" data-panel="panel-anteriores" ${tab !== "anteriores" ? "hidden" : ""} aria-labelledby="tab-anteriores">${panels.anteriores}</div>
        </div>`
        }
        ${C.demoPanelHtml()}
      </div>`,
    bind(root) {
      C.bindDemoControls(root);
      const wrap = root.querySelector("[data-tabs]");
      if (wrap) {
        Meda.A11y.bindTabs(wrap, (id) => {
          const name = id.replace("panel-", "");
          const url = `#/mis-mentorias?tab=${name}`;
          if (window.location.hash !== url) {
            history.replaceState(null, "", url);
          }
        });
      }
    },
  };
};
