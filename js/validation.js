window.Meda = window.Meda || {};

Meda.Validation = {
  validateRequired(value, label) {
    if (value === null || value === undefined || String(value).trim() === "") {
      return {
        ok: false,
        message: `Completa el campo «${label || "requerido"}» para continuar.`,
      };
    }
    return { ok: true };
  },

  validateMinLength(value, min, label) {
    const v = String(value || "").trim();
    if (v.length < min) {
      return {
        ok: false,
        message: `«${label || "Este campo"}» debe tener al menos ${min} caracteres.`,
      };
    }
    return { ok: true };
  },

  validateMaxLength(value, max, label) {
    const v = String(value || "");
    if (v.trim().length > max) {
      return {
        ok: false,
        message: `«${label || "Este campo"}» no puede superar ${max} caracteres.`,
      };
    }
    return { ok: true };
  },

  validateFutureDate(value) {
    if (!value) {
      return { ok: false, message: "Selecciona una fecha para continuar." };
    }
    const today = Meda.State.formatDateISO(new Date());
    if (value < today) {
      return {
        ok: false,
        message: "No puedes seleccionar una fecha pasada. Elige hoy o una fecha futura.",
      };
    }
    return { ok: true };
  },

  validateAvailableSlot(slotId, slots) {
    if (!slotId) {
      return {
        ok: false,
        message: "Selecciona un horario disponible para continuar.",
      };
    }
    const slot = (slots || []).find((s) => s.id === slotId || s.start === slotId);
    if (!slot) {
      return {
        ok: false,
        message: "El horario seleccionado no es válido. Elige otro de la lista.",
      };
    }
    if (slot.occupied) {
      return {
        ok: false,
        message: "Este horario ya no está disponible. Elige otro horario libre.",
      };
    }
    return { ok: true };
  },

  validateTimeRange(start, end) {
    if (!start || !end) {
      return {
        ok: false,
        message: "Indica hora de inicio y hora de fin para cada franja.",
      };
    }
    if (end <= start) {
      return {
        ok: false,
        message: "La hora final debe ser posterior a la hora inicial.",
      };
    }
    return { ok: true };
  },

  validateNoScheduleConflict(slots) {
    const list = slots || [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (Number(a.dayOfWeek) !== Number(b.dayOfWeek)) continue;
        if (a.start === b.start && a.end === b.end) {
          return {
            ok: false,
            message: "No puedes duplicar la misma franja horaria el mismo día.",
          };
        }
        const overlap = a.start < b.end && b.start < a.end;
        if (overlap) {
          return {
            ok: false,
            message:
              "Hay un conflicto entre franjas del mismo día. Ajusta las horas para que no se solapen.",
          };
        }
      }
    }
    return { ok: true };
  },

  validateRequestForm(draft, slots) {
    const errors = {};
    const req = (key, label) => {
      const r = this.validateRequired(draft[key], label);
      if (!r.ok) errors[key] = r.message;
    };

    req("subjectId", "Materia");
    req("mentorId", "Mentor");
    req("modality", "Modalidad");
    req("date", "Fecha");
    req("time", "Horario");
    req("duration", "Duración");
    req("level", "Nivel del aprendiz");
    req("topic", "Tema específico");

    if (!errors.date) {
      const d = this.validateFutureDate(draft.date);
      if (!d.ok) errors.date = d.message;
    }

    if (!errors.topic) {
      const min = this.validateMinLength(draft.topic, 5, "Tema específico");
      if (!min.ok) errors.topic = min.message;
      else {
        const max = this.validateMaxLength(draft.topic, 200, "Tema específico");
        if (!max.ok) errors.topic = max.message;
      }
    }

    if (draft.notes) {
      const maxNotes = this.validateMaxLength(draft.notes, 300, "Información adicional");
      if (!maxNotes.ok) errors.notes = maxNotes.message;
    }

    if (!errors.time) {
      const slotCheck = this.validateAvailableSlot(draft.time, slots);
      if (!slotCheck.ok) errors.time = slotCheck.message;
    }

    const durationOk = [30, 45, 60].includes(Number(draft.duration));
    if (!errors.duration && !durationOk) {
      errors.duration = "Selecciona una duración de 30, 45 o 60 minutos.";
    }

    return {
      ok: Object.keys(errors).length === 0,
      errors,
    };
  },
};
