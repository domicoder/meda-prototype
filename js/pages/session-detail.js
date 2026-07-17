window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.sessionDetail = function sessionDetailPage(ctx) {
  const C = Meda.Components;
  const id = ctx.params.id;
  let item = Meda.State.getSession(id);
  let kind = "session";
  if (!item) {
    item = Meda.State.getRequest(id);
    kind = "request";
  }
  if (!item) {
    return {
      title: "No encontrada",
      html: C.statePanel({
        type: "error",
        title: "Mentoría no encontrada",
        description: "El identificador no corresponde a una mentoría o solicitud tuya.",
        actionHtml: '<a class="btn btn--primary" href="#/mis-mentorias">Volver a mis mentorías</a>',
      }),
    };
  }

  const mentor = Meda.State.getMentor(item.mentorId);
  const subject = Meda.State.getSubject(item.subjectId);
  const roomState = kind === "session" ? Meda.State.roomStateForSession(item) : "cerrada";
  const canEnterRoom =
    kind === "session" &&
    item.modality === "virtual" &&
    item.status === "aceptada" &&
    (roomState === "disponible" || roomState === "esperando");
  const canCancel = ["pendiente", "aceptada"].includes(item.status);
  const canReschedule = kind === "session" && item.status === "aceptada";

  return {
    title: "Detalle",
    html: `
      <div class="page">
        <p class="text-sm mb-4"><a href="#/mis-mentorias">← Mis mentorías</a></p>
        <header class="page__header">
          <div class="cluster mb-2">${C.statusBadge(item.status)}</div>
          <h1>${C.escapeHtml(subject?.name || "Mentoría")}</h1>
          <p class="page__lead">${C.escapeHtml(item.topic)}</p>
        </header>

        <div class="card mb-4">
          <dl class="summary-list">
            <div class="summary-list__row"><dt class="summary-list__label">Mentor</dt><dd class="summary-list__value">${C.escapeHtml(mentor?.code || "")}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Fecha</dt><dd class="summary-list__value">${C.escapeHtml(Meda.State.formatDisplayDate(item.date))}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Hora</dt><dd class="summary-list__value">${C.escapeHtml(item.time)}</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Duración</dt><dd class="summary-list__value">${item.duration} minutos</dd></div>
            <div class="summary-list__row"><dt class="summary-list__label">Modalidad</dt><dd class="summary-list__value">${C.escapeHtml(Meda.State.modalityLabel(item.modality))}</dd></div>
            ${item.level ? `<div class="summary-list__row"><dt class="summary-list__label">Nivel</dt><dd class="summary-list__value">${C.escapeHtml(Meda.State.levelLabel(item.level))}</dd></div>` : ""}
          </dl>
        </div>

        ${
          kind === "session" && item.preparation
            ? `<section class="section"><h2>Preparación recomendada</h2><p>${C.escapeHtml(item.preparation)}</p></section>`
            : ""
        }

        ${
          item.modality === "virtual" && item.status === "aceptada"
            ? `<section class="section">
                <h2>Sala virtual</h2>
                <p class="text-sm text-muted mb-3">Solo disponible cuando la mentoría está confirmada.</p>
                <a class="btn btn--primary" href="#/mis-mentorias/${C.escapeHtml(item.id)}/sala" ${canEnterRoom ? "" : 'aria-disabled="true" tabindex="-1" style="pointer-events:none;opacity:0.55"'}>Entrar a sala virtual</a>
              </section>`
            : ""
        }

        ${
          item.modality === "presencial" && (item.location || mentor?.location)
            ? (() => {
                const loc = item.location || mentor.location;
                return `<section class="section">
                  <h2>Ubicación presencial</h2>
                  <div class="location-block">
                    <dl>
                      <dt>Campus</dt><dd>${C.escapeHtml(loc.campus)}</dd>
                      <dt>Edificio</dt><dd>${C.escapeHtml(loc.building)}</dd>
                      <dt>Aula</dt><dd>${C.escapeHtml(loc.room)}</dd>
                      <dt>Punto de encuentro</dt><dd>${C.escapeHtml(loc.meetingPoint)}</dd>
                    </dl>
                  </div>
                </section>`;
              })()
            : ""
        }

        <section class="section">
          <h2>Historial de cambios</h2>
          <div class="timeline">
            ${(item.history || [])
              .map(
                (h) => `
              <div class="timeline__item">
                <div class="timeline__date">${C.escapeHtml(h.at)}</div>
                <div>${C.escapeHtml(h.text)}</div>
              </div>`
              )
              .join("") || "<p class='text-muted text-sm'>Sin eventos registrados.</p>"}
          </div>
        </section>

        <div class="cluster">
          <a class="btn btn--ghost" href="#/mis-mentorias">Volver</a>
          ${canReschedule ? '<button type="button" class="btn btn--secondary" id="btn-reschedule">Reprogramar</button>' : ""}
          ${canCancel ? '<button type="button" class="btn btn--danger" id="btn-cancel">Cancelar</button>' : ""}
        </div>
      </div>`,
    bind(root) {
      root.querySelector("#btn-cancel")?.addEventListener("click", async () => {
        const ok = await Meda.A11y.confirmDialog({
          title: "Cancelar mentoría",
          body: "¿Seguro que deseas cancelar? Esta acción actualizará el estado a Cancelada.",
          confirmLabel: "Sí, cancelar",
          danger: true,
        });
        if (!ok) return;
        const result = Meda.State.cancelRequestOrSession(kind, item.id);
        if (!result.ok) {
          Meda.A11y.showToast(result.error, "error");
          return;
        }
        Meda.A11y.showToast("La mentoría fue cancelada", "success");
        Meda.Router.refresh();
      });

      root.querySelector("#btn-reschedule")?.addEventListener("click", () => {
        const today = Meda.State.formatDateISO(new Date());
        Meda.A11y.openModal({
          title: "Reprogramar mentoría",
          body: `
            <p id="modal-desc" class="mb-4">Elige una nueva fecha y un horario disponible.</p>
            <div class="field mb-4">
              <label class="field__label" for="rs-date">Nueva fecha</label>
              <input class="input" type="date" id="rs-date" min="${today}" value="${item.date}" />
            </div>
            <div class="field">
              <label class="field__label" for="rs-time">Nuevo horario</label>
              <select class="select" id="rs-time"></select>
            </div>`,
          footer: `
            <button type="button" class="btn btn--ghost" data-modal-close>Cancelar</button>
            <button type="button" class="btn btn--primary" id="rs-save">Guardar</button>`,
          describedBy: "modal-desc",
          onMount(dialog, close) {
            const dateInput = dialog.querySelector("#rs-date");
            const timeSelect = dialog.querySelector("#rs-time");
            function fillTimes() {
              const slots = Meda.State.getAvailableSlotsForDate(
                item.mentorId,
                dateInput.value,
                item.modality
              ).filter((s) => !s.occupied || s.start === item.time);
              timeSelect.innerHTML = slots.length
                ? slots
                    .map(
                      (s) =>
                        `<option value="${s.start}" ${s.start === item.time ? "selected" : ""}>${s.start}</option>`
                    )
                    .join("")
                : '<option value="">Sin horarios</option>';
            }
            fillTimes();
            dateInput.addEventListener("change", fillTimes);
            dialog.querySelector("#rs-save").addEventListener("click", () => {
              const date = dateInput.value;
              const time = timeSelect.value;
              if (!date || !time) {
                Meda.A11y.showToast("Selecciona fecha y horario disponibles.", "error");
                return;
              }
              const result = Meda.State.rescheduleSession(item.id, date, time);
              if (!result.ok) {
                Meda.A11y.showToast(result.error, "error");
                return;
              }
              close();
              Meda.A11y.showToast("Mentoría reprogramada", "success");
              Meda.Router.refresh();
            });
          },
        });
      });
    },
  };
};
