window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.virtualRoom = function virtualRoomPage(ctx) {
  const C = Meda.Components;
  const session = Meda.State.getSession(ctx.params.id);
  if (!session) {
    return {
      title: "Sala",
      html: C.statePanel({
        type: "error",
        title: "Sala no disponible",
        description: "No encontramos la mentoría asociada a esta sala.",
        actionHtml: '<a class="btn btn--primary" href="#/mis-mentorias">Volver</a>',
      }),
    };
  }

  if (session.modality !== "virtual") {
    return {
      title: "Sala",
      html: C.statePanel({
        type: "empty",
        title: "Esta mentoría es presencial",
        description: "La sala virtual solo aplica a mentorías virtuales. Consulta la ubicación en el detalle.",
        actionHtml: `<a class="btn btn--primary" href="#/mis-mentorias/${session.id}">Ver detalle</a>`,
      }),
    };
  }

  if (session.status === "rechazada" || session.status === "cancelada" || session.status === "pendiente") {
    return {
      title: "Sala cerrada",
      html: C.statePanel({
        type: "empty",
        title: "Sala cerrada",
        description: "No puedes entrar a la sala porque la mentoría no está confirmada o fue cancelada.",
        actionHtml: `<a class="btn btn--primary" href="#/mis-mentorias/${session.id}">Volver al detalle</a>`,
      }),
    };
  }

  const roomState = Meda.State.roomStateForSession(session);
  const stateLabels = {
    disponible: "Disponible",
    esperando: "Esperando mentor",
    finalizada: "Sesión finalizada",
    cerrada: "Sala cerrada",
  };
  const mentor = Meda.State.getMentor(session.mentorId);

  return {
    title: "Sala virtual",
    html: `
      <div class="page page--wide">
        <p class="text-sm mb-4"><a href="#/mis-mentorias/${session.id}">← Volver al detalle</a></p>
        <header class="page__header">
          <h1>Sala virtual</h1>
          <p class="page__lead">${C.escapeHtml(Meda.State.getSubject(session.subjectId)?.name || "")} · ${C.escapeHtml(session.topic)}</p>
        </header>

        <div class="virtual-room mt-4">
          <div class="room-meta">
            <span><strong>Estado de la sala:</strong> ${stateLabels[roomState] || roomState}</span>
            <span><strong>Inicio:</strong> ${C.escapeHtml(Meda.State.formatDisplayDate(session.date))} · ${C.escapeHtml(session.time)}</span>
          </div>
          <div class="virtual-room__stage">
            <div class="video-tile">
              ${C.avatar(mentor?.initials || "M", "lg")}
              <div class="video-tile__label">${C.escapeHtml(mentor?.code || "Mentor")}</div>
              <div class="video-tile__status">${roomState === "esperando" ? "Aún no se ha unido" : roomState === "finalizada" ? "Sesión finalizada" : "En sala"}</div>
            </div>
            <div class="video-tile video-tile--self">
              ${C.avatar("EA", "lg")}
              <div class="video-tile__label">Estudiante A</div>
              <div class="video-tile__status">Tú</div>
            </div>
          </div>
          <div class="room-controls" role="group" aria-label="Controles de la sala">
            <button type="button" class="btn btn--secondary" disabled aria-disabled="true">Micrófono</button>
            <button type="button" class="btn btn--secondary" disabled aria-disabled="true">Cámara</button>
            <button type="button" class="btn btn--secondary" disabled aria-disabled="true">Compartir pantalla</button>
            <button type="button" class="btn btn--danger" disabled aria-disabled="true">Colgar</button>
          </div>
        </div>
      </div>`,
  };
};
