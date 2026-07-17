window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.mentorAvailability = function mentorAvailabilityPage() {
  const C = Meda.Components;
  const mentorId = Meda.State.getState().session.userId;
  const avail = Meda.State.getState().availability[mentorId] || {
    paused: false,
    maxSessionsPerWeek: 4,
    slots: [],
  };

  let slots = avail.slots.map((s) => ({ ...s }));
  let paused = !!avail.paused;
  let maxSessions = avail.maxSessionsPerWeek || 4;

  const dayOptions = Meda.State.DAY_NAMES.map((name, i) =>
    i === 0 ? null : { value: String(i), label: name }
  ).filter(Boolean);

  function renderSlotRows() {
    if (!slots.length) {
      return `<p class="text-sm text-muted">Aún no has agregado franjas. Usa «Agregar franja».</p>`;
    }
    return slots
      .map(
        (slot, index) => `
      <div class="availability-day mb-4" data-slot-index="${index}">
        <div class="availability-day__header">
          <strong>Franja ${index + 1}</strong>
          <button type="button" class="btn btn--ghost btn--sm" data-remove="${index}">Eliminar</button>
        </div>
        <div class="slot-row">
          <div class="field">
            <label class="field__label" for="day-${index}">Día</label>
            <select class="select" id="day-${index}" data-field="dayOfWeek">
              ${dayOptions
                .map(
                  (d) =>
                    `<option value="${d.value}" ${String(slot.dayOfWeek) === d.value ? "selected" : ""}>${d.label}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="field">
            <label class="field__label" for="start-${index}">Inicio</label>
            <input class="input" type="time" id="start-${index}" data-field="start" value="${C.escapeHtml(slot.start)}" />
          </div>
          <div class="field">
            <label class="field__label" for="end-${index}">Fin</label>
            <input class="input" type="time" id="end-${index}" data-field="end" value="${C.escapeHtml(slot.end)}" />
          </div>
          <div class="field">
            <label class="field__label" for="mod-${index}">Modalidad</label>
            <select class="select" id="mod-${index}" data-field="modality">
              <option value="virtual" ${slot.modality === "virtual" ? "selected" : ""}>Virtual</option>
              <option value="presencial" ${slot.modality === "presencial" ? "selected" : ""}>Presencial</option>
            </select>
          </div>
        </div>
      </div>`
      )
      .join("");
  }

  return {
    title: "Disponibilidad",
    html: `
      <div class="page">
        <header class="page__header">
          <h1>Disponibilidad</h1>
          <p class="page__lead">Define días, franjas y modalidad. Los horarios pausados no aparecen al aprendiz.</p>
        </header>
        <form id="avail-form" class="stack">
          <div class="card">
            <label class="choice">
              <input type="checkbox" id="avail-paused" ${paused ? "checked" : ""} />
              <span class="choice__body">
                <span class="choice__title">Pausar disponibilidad</span>
                <span class="choice__desc">Los aprendices no verán tus horarios mientras esté pausada.</span>
              </span>
            </label>
            <div class="field mt-4">
              <label class="field__label" for="max-sessions">Máximo de sesiones por semana</label>
              <input class="input" type="number" id="max-sessions" min="1" max="20" value="${maxSessions}" style="max-width:8rem" />
            </div>
          </div>

          <div>
            <div class="section__header">
              <h2 class="section__title">Franjas horarias</h2>
              <button type="button" class="btn btn--secondary btn--sm" id="add-slot">Agregar franja</button>
            </div>
            <div id="slots-editor">${renderSlotRows()}</div>
          </div>

          <div class="cluster">
            <button type="submit" class="btn btn--primary">Guardar disponibilidad</button>
          </div>
        </form>
        ${C.demoPanelHtml()}
      </div>`,
    bind(root) {
      C.bindDemoControls(root);
      const editor = root.querySelector("#slots-editor");

      function readSlotsFromDom() {
        const next = [];
        root.querySelectorAll("[data-slot-index]").forEach((row, index) => {
          next.push({
            id: slots[index]?.id,
            dayOfWeek: Number(row.querySelector('[data-field="dayOfWeek"]').value),
            start: row.querySelector('[data-field="start"]').value,
            end: row.querySelector('[data-field="end"]').value,
            modality: row.querySelector('[data-field="modality"]').value,
          });
        });
        slots = next;
      }

      function refreshEditor() {
        editor.innerHTML = renderSlotRows();
        bindRemove();
      }

      function bindRemove() {
        editor.querySelectorAll("[data-remove]").forEach((btn) => {
          btn.addEventListener("click", () => {
            readSlotsFromDom();
            const idx = Number(btn.getAttribute("data-remove"));
            slots.splice(idx, 1);
            refreshEditor();
            Meda.A11y.announce("Franja eliminada");
          });
        });
      }

      bindRemove();

      root.querySelector("#add-slot").addEventListener("click", () => {
        readSlotsFromDom();
        slots.push({
          id: `${mentorId}-slot-${Date.now()}`,
          dayOfWeek: 1,
          start: "09:00",
          end: "10:00",
          modality: "virtual",
        });
        refreshEditor();
        Meda.A11y.announce("Franja agregada");
      });

      root.querySelector("#avail-form").addEventListener("submit", (e) => {
        e.preventDefault();
        readSlotsFromDom();
        paused = root.querySelector("#avail-paused").checked;
        maxSessions = Number(root.querySelector("#max-sessions").value) || 4;

        for (const slot of slots) {
          const range = Meda.Validation.validateTimeRange(slot.start, slot.end);
          if (!range.ok) {
            Meda.A11y.showToast(range.message, "error");
            return;
          }
        }
        const conflict = Meda.Validation.validateNoScheduleConflict(slots);
        if (!conflict.ok) {
          Meda.A11y.showToast(conflict.message, "error");
          return;
        }

        const result = Meda.State.saveAvailability(mentorId, {
          paused,
          maxSessionsPerWeek: maxSessions,
          slots,
        });
        if (!result.ok) {
          Meda.A11y.showToast(result.error || result.message, "error");
          return;
        }
        Meda.A11y.showToast("Disponibilidad guardada", "success");
        Meda.A11y.announce("Disponibilidad guardada correctamente");
      });
    },
  };
};
