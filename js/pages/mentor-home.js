window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.mentorHome = function mentorHomePage() {
  const C = Meda.Components;
  const s = Meda.State.getState();
  const mentorId = s.session.userId;
  const avail = s.availability[mentorId];
  const pending = Meda.State.mentorRequests().filter((r) => r.status === "pendiente");
  const upcoming = Meda.State.mentorSessions().filter((x) => x.status === "aceptada");
  const remaining = Meda.State.remainingSlotsThisWeek(mentorId);
  const sys = C.systemStateOrNull();

  return {
    title: "Inicio mentor",
    html: `
      <div class="page">
        <header class="page__header">
          <h1>Hola, ${C.escapeHtml(s.session.userCode)}</h1>
          <p class="page__lead">Gestiona solicitudes, agenda y tu disponibilidad.</p>
        </header>
        ${
          sys ||
          `
        <section class="section">
          <div class="card">
            <h2 class="card__title">Estado de disponibilidad</h2>
            <p class="mt-2">
              ${
                avail?.paused
                  ? '<span class="badge badge--warning">Disponibilidad pausada</span>'
                  : '<span class="badge badge--success">Disponible</span>'
              }
            </p>
            <p class="text-sm text-muted mt-2">Cupos restantes esta semana: <strong>${remaining}</strong></p>
            <div class="cluster mt-4">
              <a class="btn btn--secondary" href="#/mentor/disponibilidad">Configurar disponibilidad</a>
              <a class="btn btn--ghost" href="#/mentor/agenda">Ver agenda</a>
            </div>
          </div>
        </section>

        <section class="section" aria-labelledby="pend-m">
          <div class="section__header">
            <h2 id="pend-m" class="section__title">Solicitudes pendientes</h2>
            <a href="#/mentor/solicitudes">Ver todas</a>
          </div>
          ${
            pending.length
              ? `<div class="grid grid--2">${pending
                  .slice(0, 3)
                  .map((r) => {
                    const subject = Meda.State.getSubject(r.subjectId);
                    return `<article class="card">
                      <div class="card__header">
                        <div>
                          <h3 class="card__title">${C.escapeHtml(r.learnerCode)}</h3>
                          <p class="card__meta">${C.escapeHtml(subject?.name || "")}</p>
                        </div>
                        ${C.statusBadge(r.status)}
                      </div>
                      <p class="text-sm">${C.escapeHtml(r.topic)}</p>
                      <div class="card__footer">
                        <a class="btn btn--primary" href="#/mentor/solicitudes/${r.id}">Ver solicitud</a>
                      </div>
                    </article>`;
                  })
                  .join("")}</div>`
              : C.statePanel({
                  type: "empty",
                  title: "Sin solicitudes pendientes",
                  description: "Cuando un aprendiz te envíe una solicitud, aparecerá aquí.",
                })
          }
        </section>

        <section class="section" aria-labelledby="up-m">
          <div class="section__header">
            <h2 id="up-m" class="section__title">Próximas mentorías</h2>
          </div>
          ${
            upcoming.length
              ? `<div class="grid grid--2">${upcoming
                  .slice(0, 2)
                  .map((item) => C.sessionCard(item, `#/mentor/agenda`))
                  .join("")}</div>`
              : C.statePanel({
                  type: "empty",
                  title: "No hay mentorías próximas",
                  description: "Las sesiones aceptadas se mostrarán en esta lista.",
                })
          }
        </section>`
        }
        ${C.demoPanelHtml()}
      </div>`,
    bind(root) {
      C.bindDemoControls(root);
    },
  };
};
