window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.requestSuccess = function requestSuccessPage() {
  const C = Meda.Components;
  const id = Meda.State.getState().lastCreatedRequestId;
  const request = id ? Meda.State.getRequest(id) : Meda.State.learnerRequests()[0];
  const mentor = request ? Meda.State.getMentor(request.mentorId) : null;
  const subject = request ? Meda.State.getSubject(request.subjectId) : null;

  return {
    title: "Solicitud enviada",
    html: `
      <div class="page">
        <div class="success-hero">
          <div class="success-hero__icon">${C.icon("success")}</div>
          <h1>Tu solicitud fue enviada</h1>
          <p class="mt-2">${C.statusBadge("pendiente")}</p>
          <p class="page__lead mt-4" style="margin-inline:auto">
            El mentor revisará tu pedido. Te avisaremos cuando cambie el estado.
          </p>
        </div>
        ${
          request
            ? `<div class="card">
          <h2 class="card__title">Resumen</h2>
          <ul class="stack stack--sm text-sm mt-4">
            <li><strong>Mentor:</strong> ${C.escapeHtml(mentor?.code || "")}</li>
            <li><strong>Materia:</strong> ${C.escapeHtml(subject?.name || "")}</li>
            <li><strong>Tema:</strong> ${C.escapeHtml(request.topic)}</li>
            <li><strong>Cuándo:</strong> ${C.escapeHtml(Meda.State.formatDisplayDate(request.date))} · ${C.escapeHtml(request.time)}</li>
            <li><strong>Modalidad:</strong> ${C.escapeHtml(Meda.State.modalityLabel(request.modality))}</li>
          </ul>
        </div>`
            : ""
        }
        <div class="stack mt-6">
          <a class="btn btn--primary btn--block" href="#/mis-mentorias">Ver mis mentorías</a>
          <a class="btn btn--secondary btn--block" href="#/inicio">Volver al inicio</a>
        </div>
      </div>`,
  };
};
