window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.requestSummary = function requestSummaryPage() {
  const C = Meda.Components;
  const draft = Meda.State.getState().draftRequest;
  if (!draft) {
    return {
      title: "Resumen",
      html: C.statePanel({
        type: "empty",
        title: "No hay solicitud para revisar",
        description: "Primero completa el formulario de solicitud.",
        actionHtml: '<a class="btn btn--primary" href="#/materias">Explorar materias</a>',
      }),
    };
  }

  const mentor = Meda.State.getMentor(draft.mentorId);
  const subject = Meda.State.getSubject(draft.subjectId);
  const editHref = `#/solicitar/${draft.mentorId}?materia=${draft.subjectId}`;

  const rows = [
    ["Mentor", mentor?.code || draft.mentorId],
    ["Materia", subject?.name || draft.subjectId],
    ["Tema", draft.topic],
    ["Modalidad", Meda.State.modalityLabel(draft.modality)],
    ["Fecha", Meda.State.formatDisplayDate(draft.date)],
    ["Horario", draft.time],
    ["Duración", `${draft.duration} minutos`],
    ["Nivel", Meda.State.levelLabel(draft.level)],
    ["Información adicional", draft.notes || "—"],
  ];

  return {
    title: "Resumen de solicitud",
    html: `
      <div class="page">
        <header class="page__header">
          <h1>Resumen de solicitud</h1>
          <p class="page__lead">Revisa los datos antes de enviar. Puedes editar cualquier sección.</p>
        </header>
        ${C.alertBox(
          "info",
          "Importante",
          "La solicitud quedará pendiente hasta que el mentor la revise."
        )}
        <div class="card mt-4">
          <dl class="summary-list">
            ${rows
              .map(
                ([label, value]) => `
              <div class="summary-list__row">
                <dt class="summary-list__label">${C.escapeHtml(label)}</dt>
                <dd class="summary-list__value">${C.escapeHtml(value)}
                  <div class="summary-list__actions">
                    <a class="text-sm" href="${editHref}">Editar</a>
                  </div>
                </dd>
              </div>`
              )
              .join("")}
          </dl>
        </div>
        <div class="cluster mt-6">
          <a class="btn btn--ghost" href="${editHref}">Volver</a>
          <button type="button" class="btn btn--primary" id="btn-send">Enviar solicitud</button>
        </div>
      </div>`,
    bind(root) {
      root.querySelector("#btn-send").addEventListener("click", async () => {
        if (Meda.State.getState().demo.offline) {
          Meda.A11y.showToast("Sin conexión. No se pudo enviar la solicitud.", "error");
          return;
        }
        const ok = await Meda.A11y.confirmDialog({
          title: "Enviar solicitud",
          body: "¿Confirmas el envío de esta solicitud de mentoría? El mentor recibirá tu pedido y podrá aceptarlo o rechazarlo.",
          confirmLabel: "Enviar solicitud",
        });
        if (!ok) return;
        const result = Meda.State.createRequestFromDraft();
        if (!result.ok) {
          Meda.A11y.showToast(result.error, "error");
          return;
        }
        Meda.A11y.showToast("Tu solicitud fue enviada", "success");
        Meda.Router.navigate("/solicitud/enviada");
      });
    },
  };
};
