window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.mentorAgenda = function mentorAgendaPage() {
  const C = Meda.Components;
  const sessions = Meda.State.mentorSessions()
    .slice()
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const sys = C.systemStateOrNull();

  const byDate = {};
  sessions.forEach((s) => {
    if (!byDate[s.date]) byDate[s.date] = [];
    byDate[s.date].push(s);
  });

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = today.toLocaleDateString("es-DO", { month: "long", year: "numeric" });

  let calendarCells = "";
  ["D", "L", "M", "X", "J", "V", "S"].forEach((d) => {
    calendarCells += `<div class="calendar-cell calendar-cell--head">${d}</div>`;
  });
  for (let i = 0; i < startPad; i++) {
    calendarCells += `<div class="calendar-cell calendar-cell--muted"></div>`;
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = Meda.State.formatDateISO(new Date(year, month, day));
    const events = byDate[iso] || [];
    calendarCells += `<div class="calendar-cell">
      <div>${day}</div>
      ${events
        .slice(0, 2)
        .map((ev) => {
          const href = ev.requestId
            ? `#/mentor/solicitudes/${C.escapeHtml(ev.requestId)}`
            : "#/mentor/agenda";
          return `<a class="calendar-event" href="${href}">${C.escapeHtml(ev.time)} ${C.escapeHtml(ev.learnerCode)}</a>`;
        })
        .join("")}
    </div>`;
  }

  const listHtml = Object.keys(byDate)
    .sort()
    .map((date) => {
      return `
        <div class="agenda-day">
          <h3 class="agenda-day__title">${C.escapeHtml(Meda.State.formatDisplayDate(date))}</h3>
          <div class="stack">
            ${byDate[date]
              .map((item) => {
                const subject = Meda.State.getSubject(item.subjectId);
                return `
                <article class="card">
                  <div class="card__header">
                    <div>
                      <h4 class="card__title">${C.escapeHtml(item.time)} · ${C.escapeHtml(item.learnerCode)}</h4>
                      <p class="card__meta">${C.escapeHtml(subject?.name || "")} · ${C.escapeHtml(Meda.State.modalityLabel(item.modality))}</p>
                    </div>
                    ${C.statusBadge(item.status)}
                  </div>
                  <p class="text-sm">${C.escapeHtml(item.topic)}</p>
                  <div class="card__footer">
                    ${
                      item.requestId
                        ? `<a class="btn btn--secondary btn--sm" href="#/mentor/solicitudes/${item.requestId}">Ver solicitud</a>`
                        : ""
                    }
                  </div>
                </article>`;
              })
              .join("")}
          </div>
        </div>`;
    })
    .join("");

  return {
    title: "Agenda",
    html: `
      <div class="page page--wide">
        <header class="page__header">
          <h1>Agenda</h1>
          <p class="page__lead">Consulta tus mentorías confirmadas en orden cronológico.</p>
        </header>
        ${
          sys ||
          `
        <div class="agenda-calendar" aria-label="Calendario del mes">
          <h2 class="mb-4" style="text-transform:capitalize">${C.escapeHtml(monthLabel)}</h2>
          <div class="calendar-grid">${calendarCells}</div>
        </div>
        <div class="agenda-list">
          ${
            sessions.length
              ? listHtml
              : C.statePanel({
                  type: "empty",
                  title: "Agenda vacía",
                  description: "Cuando aceptes solicitudes, las mentorías aparecerán aquí.",
                  actionHtml: '<a class="btn btn--primary" href="#/mentor/solicitudes">Ver solicitudes</a>',
                })
          }
        </div>`
        }
        ${C.demoPanelHtml()}
      </div>`,
    bind(root) {
      C.bindDemoControls(root);
    },
  };
};
