window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.mentorRequestDetail = function mentorRequestDetailPage(ctx) {
  const C = Meda.Components;
  const request = Meda.State.getRequest(ctx.params.id);
  if (!request) {
    return {
      title: "Solicitud",
      html: C.statePanel({
        type: "error",
        title: "Solicitud no encontrada",
        description: "El identificador no corresponde a una solicitud válida.",
        actionHtml: '<a class="btn btn--primary" href="#/mentor/solicitudes">Volver</a>',
      }),
    };
  }

  // Only show if it's for current mentor (or demo)
  if (
    Meda.State.getState().session.role === "mentor" &&
    request.mentorId !== Meda.State.getState().session.userId
  ) {
    return {
      title: "Sin permiso",
      html: C.statePanel({
        type: "error",
        title: "No puedes gestionar esta solicitud",
        description: "Esta solicitud pertenece a otro mentor en la demostración.",
        actionHtml: '<a class="btn btn--primary" href="#/mentor/solicitudes">Volver</a>',
      }),
    };
  }

  const subject = Meda.State.getSubject(request.subjectId);
  const canManage = request.status === "pendiente";

  return {
    title: "Detalle de solicitud",
    html: `
      <div class="page">
        <p class="text-sm mb-4"><a href="#/mentor/solicitudes">← Solicitudes</a></p>
        <header class="page__header">
          <div class="mb-2">${C.statusBadge(request.status)}</div>
          <h1>Solicitud de ${C.escapeHtml(request.learnerCode)}</h1>
          <p class="page__lead">${C.escapeHtml(subject?.name || "")}</p>
        </header>

        <div class="card mb-4">
          <dl class="summary-list">
            <div class="summary-list__row"><dt class="summary-list__label">Estudiante</dt><dd class="summary-list__value">${C.escapeHtml(request.learnerCode)}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Materia</dt><dd class="summary-list__value">${C.escapeHtml(subject?.name || "")}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Tema</dt><dd class="summary-list__value">${C.escapeHtml(request.topic)}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Nivel declarado</dt><dd class="summary-list__value">${C.escapeHtml(Meda.State.levelLabel(request.level))}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Modalidad</dt><dd class="summary-list__value">${C.escapeHtml(Meda.State.modalityLabel(request.modality))}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Fecha</dt><dd class="summary-list__value">${C.escapeHtml(Meda.State.formatDisplayDate(request.date))}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Hora</dt><dd class="summary-list__value">${C.escapeHtml(request.time)}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Duración</dt><dd class="summary-list__value">${request.duration} minutos</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Información adicional</dt><dd class="summary-list__value">${C.escapeHtml(request.notes || "—")}</dd></div>
            ${
              request.rejectionReason
                ? `<div class="summary-list__row"><dt class="summary-list__label">Motivo de rechazo</dt><dd class="summary-list__value">${C.escapeHtml(request.rejectionReason)}</dd></div>`
                : ""
            }
          </dl>
        </div>

        <div class="cluster">
          <a class="btn btn--ghost" href="#/mentor/solicitudes">Volver</a>
          ${
            canManage
              ? `
            <button type="button" class="btn btn--danger" id="btn-reject">Rechazar solicitud</button>
            <button type="button" class="btn btn--primary" id="btn-accept">Aceptar solicitud</button>`
              : ""
          }
        </div>
      </div>`,
    bind(root) {
      root.querySelector("#btn-accept")?.addEventListener("click", async () => {
        const ok = await Meda.A11y.confirmDialog({
          title: "Aceptar solicitud",
          body: "Al aceptar, la mentoría se agregará a tu agenda y el horario quedará reservado. ¿Deseas continuar?",
          confirmLabel: "Aceptar",
        });
        if (!ok) return;
        const result = Meda.State.acceptRequest(request.id);
        if (!result.ok) {
          Meda.A11y.showToast(result.error, "error");
          return;
        }
        Meda.A11y.showToast("La mentoría fue aceptada", "success");
        Meda.Router.refresh();
      });

      root.querySelector("#btn-reject")?.addEventListener("click", () => {
        Meda.A11y.openModal({
          title: "Rechazar solicitud",
          body: `
            <p id="modal-desc" class="mb-4">Puedes indicar una razón breve (opcional) para orientar al aprendiz.</p>
            <div class="field">
              <label class="field__label" for="reject-reason">Razón (opcional)</label>
              <textarea class="textarea" id="reject-reason" maxlength="200" rows="3" placeholder="Ej. Ese horario ya no me queda disponible"></textarea>
            </div>`,
          footer: `
            <button type="button" class="btn btn--ghost" data-modal-close>Cancelar</button>
            <button type="button" class="btn btn--danger" id="confirm-reject">Rechazar</button>`,
          describedBy: "modal-desc",
          onMount(dialog, close) {
            dialog.querySelector("#confirm-reject").addEventListener("click", () => {
              const reason = dialog.querySelector("#reject-reason").value;
              const result = Meda.State.rejectRequest(request.id, reason);
              if (!result.ok) {
                Meda.A11y.showToast(result.error, "error");
                return;
              }
              close();
              Meda.A11y.showToast("Solicitud rechazada", "success");
              Meda.Router.refresh();
            });
          },
        });
      });
    },
  };
};
