window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.requestForm = function requestFormPage(ctx) {
  const C = Meda.Components;
  const mentor = Meda.State.getMentor(ctx.params.id);
  if (!mentor) {
    return {
      title: "Error",
      html: C.statePanel({
        type: "error",
        title: "Mentor no encontrado",
        description: "No se puede iniciar la solicitud.",
        actionHtml: '<a class="btn btn--primary" href="#/materias">Volver</a>',
      }),
    };
  }

  let errors = {};
  try {
    const raw = sessionStorage.getItem("meda-form-errors");
    if (raw) {
      errors = JSON.parse(raw);
      sessionStorage.removeItem("meda-form-errors");
    }
  } catch (e) {
    /* ignore */
  }

  const existing = Meda.State.getState().draftRequest;
  const subjectId = ctx.query.materia || existing?.subjectId || mentor.subjects[0];
  const today = Meda.State.formatDateISO(new Date());
  const draft = {
    mentorId: mentor.id,
    subjectId,
    modality: existing?.modality || mentor.modalities[0],
    date: existing?.date || today,
    time: existing?.time || "",
    duration: existing?.duration || 45,
    topic: existing?.topic || "",
    level: existing?.level || "",
    notes: existing?.notes || "",
  };

  if (Meda.State.getState().demo.offline) {
    return {
      title: "Solicitar mentoría",
      html: `<div class="page"><h1>Solicitar mentoría</h1>${C.systemStateOrNull()}</div>`,
      bind(root) {
        C.bindDemoControls(root);
      },
    };
  }

  function slotsForDraft() {
    return Meda.State.getAvailableSlotsForDate(mentor.id, draft.date, draft.modality);
  }

  function renderSlots(selected) {
    const slots = slotsForDraft();
    if (!slots.length) {
      return `<p class="text-sm text-muted">Sin disponibilidad para esta fecha y modalidad. Prueba otra fecha.</p>`;
    }
    return `
      <div class="slot-list" role="group" aria-label="Horarios disponibles">
        ${slots
          .map(
            (s) => `
          <button type="button" class="slot-item" data-time="${C.escapeHtml(s.start)}"
            aria-pressed="${selected === s.start}" ${s.occupied ? "disabled" : ""}>
            ${C.escapeHtml(s.start)}
          </button>`
          )
          .join("")}
      </div>
      <p class="field__hint mt-2">Los horarios tachados ya están ocupados.</p>`;
  }

  const subjectOptions = mentor.subjects.map((id) => {
    const s = Meda.State.getSubject(id);
    return { value: id, label: s?.name || id };
  });

  const html = `
    <div class="page">
      <header class="page__header">
        <h1>Solicitar mentoría</h1>
        <p class="page__lead">Completa los datos. La solicitud quedará pendiente hasta que el mentor la revise.</p>
      </header>
      <form id="request-form" novalidate class="stack">
        <div class="form-section">
          <h2 class="form-section__title">1. Materia y mentor</h2>
          ${C.field({
            id: "subjectId",
            label: "Materia",
            type: "select",
            required: true,
            value: draft.subjectId,
            error: errors.subjectId,
            options: subjectOptions,
          })}
          <p class="text-sm mt-2">Mentor: <strong>${C.escapeHtml(mentor.code)}</strong></p>
        </div>
        <div class="form-section">
          <h2 class="form-section__title">2. Modalidad y horario</h2>
          <fieldset class="field">
            <legend class="field__label">Modalidad <span aria-hidden="true">*</span></legend>
            <div class="choice-group">
              ${mentor.modalities
                .map(
                  (m) => `
                <label class="choice">
                  <input type="radio" name="modality" value="${m}" ${draft.modality === m ? "checked" : ""} />
                  <span class="choice__body"><span class="choice__title">${Meda.State.modalityLabel(m)}</span></span>
                </label>`
                )
                .join("")}
            </div>
            ${errors.modality ? `<p class="field__error" role="alert">${C.escapeHtml(errors.modality)}</p>` : ""}
          </fieldset>
          ${C.field({
            id: "date",
            label: "Fecha",
            type: "date",
            required: true,
            value: draft.date,
            min: today,
            error: errors.date,
            hint: "No se permiten fechas pasadas.",
          })}
          <div class="field">
            <span class="field__label" id="time-label">Horario <span aria-hidden="true">*</span></span>
            <div id="slots-container">${renderSlots(draft.time)}</div>
            ${errors.time ? `<p class="field__error" role="alert">${C.escapeHtml(errors.time)}</p>` : ""}
          </div>
          ${C.field({
            id: "duration",
            label: "Duración",
            type: "select",
            required: true,
            value: String(draft.duration),
            error: errors.duration,
            options: [
              { value: "30", label: "30 minutos" },
              { value: "45", label: "45 minutos" },
              { value: "60", label: "60 minutos" },
            ],
          })}
        </div>
        <div class="form-section">
          <h2 class="form-section__title">3. Tema y nivel</h2>
          ${C.field({
            id: "topic",
            label: "Tema específico",
            type: "textarea",
            required: true,
            value: draft.topic,
            maxLength: 200,
            rows: 3,
            error: errors.topic,
            hint: "Mínimo 5 y máximo 200 caracteres.",
          })}
          <fieldset class="field">
            <legend class="field__label">Nivel del aprendiz <span aria-hidden="true">*</span></legend>
            <div class="choice-group">
              ${[
                ["comenzando", "Estoy comenzando"],
                ["basico", "Tengo conocimientos básicos"],
                ["intentado", "Ya intenté resolverlo"],
              ]
                .map(
                  ([v, l]) => `
                <label class="choice">
                  <input type="radio" name="level" value="${v}" ${draft.level === v ? "checked" : ""} />
                  <span class="choice__body"><span class="choice__title">${l}</span></span>
                </label>`
                )
                .join("")}
            </div>
            ${errors.level ? `<p class="field__error" role="alert">${C.escapeHtml(errors.level)}</p>` : ""}
          </fieldset>
          ${C.field({
            id: "notes",
            label: "Información adicional (opcional)",
            type: "textarea",
            value: draft.notes,
            maxLength: 300,
            rows: 3,
            error: errors.notes,
          })}
        </div>
        <div class="cluster">
          <a class="btn btn--ghost" href="#/mentores/${mentor.id}?materia=${draft.subjectId}">Volver</a>
          <button type="submit" class="btn btn--primary">Continuar al resumen</button>
        </div>
      </form>
      ${C.demoPanelHtml()}
    </div>`;

  return {
    title: "Solicitar mentoría",
    html,
    bind(root) {
      C.bindDemoControls(root);
      C.bindCounters(root);
      if (Object.keys(errors).length) {
        window.setTimeout(() => Meda.A11y.focusFirstError(root), 0);
      }

      function readDraft() {
        draft.subjectId = root.querySelector("#subjectId").value;
        draft.modality =
          root.querySelector('input[name="modality"]:checked')?.value || "";
        draft.date = root.querySelector("#date").value;
        draft.duration = root.querySelector("#duration").value;
        draft.topic = root.querySelector("#topic").value;
        draft.level = root.querySelector('input[name="level"]:checked')?.value || "";
        draft.notes = root.querySelector("#notes").value;
      }

      function refreshSlots() {
        readDraft();
        root.querySelector("#slots-container").innerHTML = renderSlots(draft.time);
        bindSlots();
      }

      function bindSlots() {
        root.querySelectorAll(".slot-item").forEach((btn) => {
          btn.addEventListener("click", () => {
            draft.time = btn.getAttribute("data-time");
            root.querySelectorAll(".slot-item").forEach((b) => {
              b.setAttribute(
                "aria-pressed",
                b.getAttribute("data-time") === draft.time ? "true" : "false"
              );
            });
          });
        });
      }

      bindSlots();
      root.querySelector("#date").addEventListener("change", refreshSlots);
      root.querySelectorAll('input[name="modality"]').forEach((el) => {
        el.addEventListener("change", () => {
          draft.time = "";
          refreshSlots();
        });
      });

      root.querySelector("#request-form").addEventListener("submit", (e) => {
        e.preventDefault();
        if (Meda.State.getState().demo.offline) {
          Meda.A11y.showToast("Sin conexión. No se pudo guardar.", "error");
          return;
        }
        readDraft();
        const result = Meda.Validation.validateRequestForm(draft, slotsForDraft());
        if (!result.ok) {
          sessionStorage.setItem("meda-form-errors", JSON.stringify(result.errors));
          Meda.State.setDraftRequest(draft);
          Meda.A11y.announce("Hay errores en el formulario. Revisa los campos marcados.");
          Meda.Router.refresh();
          return;
        }
        Meda.State.setDraftRequest(draft);
        Meda.Router.navigate("/solicitud/resumen");
      });
    },
  };
};
