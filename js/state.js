window.Meda = window.Meda || {};

(function () {
  const DAY_NAMES = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];

  let state = null;
  const listeners = [];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(Meda.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1) {
          state = parsed;
          applyPreferencesToDom();
          return;
        }
      }
    } catch (e) {
      console.warn("No se pudo leer localStorage", e);
    }
    state = Meda.createSeedData();
    persist();
    applyPreferencesToDom();
  }

  function persist() {
    try {
      localStorage.setItem(Meda.STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("No se pudo guardar localStorage", e);
    }
  }

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (e) {
        console.error(e);
      }
    });
  }

  function applyPreferencesToDom() {
    const p = state.preferences;
    const html = document.documentElement;
    html.classList.toggle("text-lg", p.textSize === "large");
    html.classList.toggle("contrast-high", !!p.highContrast);
    html.classList.toggle("reduce-motion", !!p.reduceMotion);
    html.classList.toggle("density-compact", p.density === "compact");
    html.setAttribute("data-theme", p.theme === "dark" ? "dark" : "light");
  }

  function getState() {
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
    return () => {
      const i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  function resetPrototype() {
    localStorage.removeItem(Meda.STORAGE_KEY);
    state = Meda.createSeedData();
    persist();
    applyPreferencesToDom();
    notify();
    return state;
  }

  function updatePreferences(partial) {
    state.preferences = { ...state.preferences, ...partial };
    applyPreferencesToDom();
    persist();
    notify();
  }

  function setDemoFlag(key, value) {
    state.demo[key] = value;
    if (key === "offline") {
      state.ui.connection = value ? "offline" : "online";
    }
    persist();
    notify();
  }

  function clearDemoFlags() {
    state.demo = { loading: false, error: false, offline: false, emptyLists: false };
    state.ui.connection = "online";
    persist();
    notify();
  }

  function loginAs(role) {
    if (role === "aprendiz") {
      state.session = {
        authenticated: true,
        role: "aprendiz",
        userId: "estudiante-a",
        userCode: "Estudiante A",
      };
    } else {
      state.session = {
        authenticated: true,
        role: "mentor",
        userId: "mentor-a",
        userCode: "Mentor A",
      };
    }
    persist();
    notify();
  }

  function logout() {
    state.session = {
      authenticated: false,
      role: null,
      userId: null,
      userCode: null,
    };
    state.draftRequest = null;
    persist();
    notify();
  }

  function getSubject(id) {
    return state.subjects.find((s) => s.id === id) || null;
  }

  function getMentor(id) {
    return state.mentors.find((m) => m.id === id) || null;
  }

  function getRequest(id) {
    return state.requests.find((r) => r.id === id) || null;
  }

  function getSession(id) {
    return state.sessions.find((s) => s.id === id) || null;
  }

  function mentorsForSubject(subjectId) {
    if (state.demo.emptyLists) return [];
    return state.mentors.filter(
      (m) =>
        m.subjects.includes(subjectId) &&
        !state.availability[m.id]?.paused
    );
  }

  function mentorCountForSubject(subjectId) {
    return mentorsForSubject(subjectId).length;
  }

  function getOccupiedSlots(mentorId, date, excludeRequestId) {
    const occupied = new Set();
    state.requests.forEach((r) => {
      if (excludeRequestId && r.id === excludeRequestId) return;
      if (
        r.mentorId === mentorId &&
        r.date === date &&
        (r.status === "pendiente" || r.status === "aceptada")
      ) {
        occupied.add(r.time);
      }
    });
    state.sessions.forEach((s) => {
      if (
        s.mentorId === mentorId &&
        s.date === date &&
        (s.status === "aceptada" || s.status === "pendiente")
      ) {
        occupied.add(s.time);
      }
    });
    return occupied;
  }

  function getAvailableSlotsForDate(mentorId, date, modality) {
    const avail = state.availability[mentorId];
    if (!avail || avail.paused) return [];
    const d = new Date(date + "T12:00:00");
    if (Number.isNaN(d.getTime())) return [];
    const day = d.getDay();
    const occupied = getOccupiedSlots(mentorId, date);
    return avail.slots
      .filter((slot) => {
        if (slot.dayOfWeek !== day) return false;
        if (modality && slot.modality !== modality) return false;
        return true;
      })
      .map((slot) => ({
        ...slot,
        occupied: occupied.has(slot.start),
        label: `${slot.start} – ${slot.end}`,
      }));
  }

  function nextAvailableSlot(mentorId) {
    const avail = state.availability[mentorId];
    if (!avail || avail.paused) return null;
    for (let offset = 0; offset < 21; offset++) {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      const date = formatDateISO(d);
      const slots = getAvailableSlotsForDate(mentorId, date, null).filter(
        (s) => !s.occupied
      );
      if (slots.length) {
        return { date, slot: slots[0], label: `${formatDisplayDate(date)} · ${slots[0].start}` };
      }
    }
    return null;
  }

  function formatDateISO(d) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function formatDisplayDate(iso) {
    const d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("es-DO", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function setDraftRequest(draft) {
    state.draftRequest = draft ? { ...draft } : null;
    persist();
    notify();
  }

  function updateDraftRequest(partial) {
    state.draftRequest = { ...(state.draftRequest || {}), ...partial };
    persist();
    notify();
  }

  function nextId(prefix, list) {
    const nums = list
      .map((item) => {
        const m = String(item.id).match(/(\d+)$/);
        return m ? parseInt(m[1], 10) : 0;
      })
      .filter((n) => !Number.isNaN(n));
    const max = nums.length ? Math.max(...nums) : 0;
    return `${prefix}-${String(max + 1).padStart(3, "0")}`;
  }

  function createRequestFromDraft() {
    const draft = state.draftRequest;
    if (!draft) return { ok: false, error: "No hay borrador de solicitud." };

    const occupied = getOccupiedSlots(draft.mentorId, draft.date);
    if (occupied.has(draft.time)) {
      return { ok: false, error: "Este horario ya no está disponible. Elige otro." };
    }

    const id = nextId("solicitud", state.requests);
    const now = new Date().toISOString();
    const request = {
      id,
      learnerId: state.session.userId,
      learnerCode: state.session.userCode,
      mentorId: draft.mentorId,
      subjectId: draft.subjectId,
      topic: draft.topic.trim(),
      level: draft.level,
      modality: draft.modality,
      date: draft.date,
      time: draft.time,
      duration: Number(draft.duration),
      notes: (draft.notes || "").trim(),
      status: "pendiente",
      createdAt: formatDateISO(new Date()),
      rejectionReason: null,
      history: [{ at: now, text: "Solicitud creada" }],
    };
    state.requests.unshift(request);
    state.lastCreatedRequestId = id;
    state.draftRequest = null;
    persist();
    notify();
    return { ok: true, request };
  }

  function cancelRequestOrSession(type, id) {
    const now = new Date().toISOString();
    if (type === "request") {
      const r = getRequest(id);
      if (!r) return { ok: false, error: "Solicitud no encontrada." };
      if (r.status !== "pendiente" && r.status !== "aceptada") {
        return { ok: false, error: "Esta solicitud ya no se puede cancelar." };
      }
      r.status = "cancelada";
      r.history.push({ at: now, text: "Solicitud cancelada por el aprendiz" });
      const linked = state.sessions.find((s) => s.requestId === id);
      if (linked && linked.status === "aceptada") {
        linked.status = "cancelada";
        linked.history.push({ at: now, text: "Mentoría cancelada" });
      }
    } else {
      const s = getSession(id);
      if (!s) return { ok: false, error: "Mentoría no encontrada." };
      if (s.status !== "aceptada") {
        return { ok: false, error: "Esta mentoría ya no se puede cancelar." };
      }
      s.status = "cancelada";
      s.history.push({ at: now, text: "Mentoría cancelada" });
      if (s.requestId) {
        const r = getRequest(s.requestId);
        if (r) {
          r.status = "cancelada";
          r.history.push({ at: now, text: "Cancelada desde mentoría" });
        }
      }
    }
    persist();
    notify();
    return { ok: true };
  }

  function rescheduleSession(sessionId, date, time) {
    const s = getSession(sessionId);
    if (!s || s.status !== "aceptada") {
      return { ok: false, error: "No se puede reprogramar esta mentoría." };
    }
    const occupied = getOccupiedSlots(s.mentorId, date);
    if (occupied.has(time) && !(s.date === date && s.time === time)) {
      return { ok: false, error: "Este horario ya no está disponible." };
    }
    const now = new Date().toISOString();
    s.date = date;
    s.time = time;
    s.history.push({
      at: now,
      text: `Reprogramada a ${formatDisplayDate(date)} ${time}`,
    });
    if (s.requestId) {
      const r = getRequest(s.requestId);
      if (r) {
        r.date = date;
        r.time = time;
        r.history.push({ at: now, text: "Fecha y horario actualizados" });
      }
    }
    persist();
    notify();
    return { ok: true };
  }

  function acceptRequest(requestId) {
    const r = getRequest(requestId);
    if (!r) return { ok: false, error: "Solicitud no encontrada." };
    if (r.status !== "pendiente") {
      return { ok: false, error: "Esta solicitud ya fue gestionada." };
    }
    const occupied = getOccupiedSlots(r.mentorId, r.date, r.id);
    if (occupied.has(r.time)) {
      return {
        ok: false,
        error: "Hay un conflicto de horario. No se puede aceptar esta solicitud.",
      };
    }

    const now = new Date().toISOString();
    r.status = "aceptada";
    r.history.push({ at: now, text: "Solicitud aceptada por el mentor" });

    const mentor = getMentor(r.mentorId);
    const sessionId = nextId("mentoria", state.sessions);
    const session = {
      id: sessionId,
      requestId: r.id,
      learnerId: r.learnerId,
      learnerCode: r.learnerCode,
      mentorId: r.mentorId,
      subjectId: r.subjectId,
      topic: r.topic,
      modality: r.modality,
      date: r.date,
      time: r.time,
      duration: r.duration,
      status: "aceptada",
      location:
        r.modality === "presencial" && mentor?.location
          ? { ...mentor.location }
          : null,
      preparation:
        "Revisa tus apuntes del tema y prepara preguntas concretas para aprovechar la sesión.",
      history: [{ at: now, text: "Mentoría confirmada" }],
    };
    state.sessions.unshift(session);
    persist();
    notify();
    return { ok: true, session };
  }

  function rejectRequest(requestId, reason) {
    const r = getRequest(requestId);
    if (!r) return { ok: false, error: "Solicitud no encontrada." };
    if (r.status !== "pendiente") {
      return { ok: false, error: "Esta solicitud ya fue gestionada." };
    }
    const now = new Date().toISOString();
    r.status = "rechazada";
    r.rejectionReason = (reason || "").trim() || null;
    r.history.push({
      at: now,
      text: reason
        ? `Solicitud rechazada: ${reason.trim()}`
        : "Solicitud rechazada por el mentor",
    });
    persist();
    notify();
    return { ok: true };
  }

  function saveAvailability(mentorId, payload) {
    const conflicts = Meda.Validation.validateNoScheduleConflict(payload.slots);
    if (!conflicts.ok) return conflicts;

    for (const slot of payload.slots) {
      const range = Meda.Validation.validateTimeRange(slot.start, slot.end);
      if (!range.ok) return range;
    }

    state.availability[mentorId] = {
      paused: !!payload.paused,
      maxSessionsPerWeek: Number(payload.maxSessionsPerWeek) || 4,
      slots: payload.slots.map((s, i) => ({
        id: s.id || `${mentorId}-slot-${Date.now()}-${i}`,
        dayOfWeek: Number(s.dayOfWeek),
        start: s.start,
        end: s.end,
        modality: s.modality,
      })),
    };
    const mentor = getMentor(mentorId);
    if (mentor) mentor.availabilityPaused = !!payload.paused;
    persist();
    notify();
    return { ok: true };
  }

  function learnerRequests() {
    if (state.demo.emptyLists) return [];
    return state.requests.filter((r) => r.learnerId === state.session.userId);
  }

  function learnerSessions() {
    if (state.demo.emptyLists) return [];
    return state.sessions.filter((s) => s.learnerId === state.session.userId);
  }

  function mentorRequests(mentorId) {
    if (state.demo.emptyLists) return [];
    const id = mentorId || state.session.userId;
    return state.requests.filter((r) => r.mentorId === id);
  }

  function mentorSessions(mentorId) {
    if (state.demo.emptyLists) return [];
    const id = mentorId || state.session.userId;
    return state.sessions.filter((s) => s.mentorId === id);
  }

  function remainingSlotsThisWeek(mentorId) {
    const avail = state.availability[mentorId];
    if (!avail) return 0;
    const max = avail.maxSessionsPerWeek || 0;
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay() + 1);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const startIso = formatDateISO(start);
    const endIso = formatDateISO(end);
    const count = state.sessions.filter(
      (s) =>
        s.mentorId === mentorId &&
        s.status === "aceptada" &&
        s.date >= startIso &&
        s.date <= endIso
    ).length;
    return Math.max(0, max - count);
  }

  function statusLabel(status) {
    const map = {
      pendiente: "Pendiente",
      aceptada: "Aceptada",
      rechazada: "Rechazada",
      cancelada: "Cancelada",
      completada: "Completada",
    };
    return map[status] || status;
  }

  function modalityLabel(m) {
    return m === "virtual" ? "Virtual" : m === "presencial" ? "Presencial" : m;
  }

  function levelLabel(level) {
    const map = {
      comenzando: "Estoy comenzando",
      basico: "Tengo conocimientos básicos",
      intentado: "Ya intenté resolverlo",
    };
    return map[level] || level;
  }

  function isPastDate(iso) {
    const today = formatDateISO(new Date());
    return iso < today;
  }

  function roomStateForSession(session) {
    if (!session || session.modality !== "virtual") return "no-aplica";
    if (session.status === "completada") return "finalizada";
    if (session.status === "cancelada" || session.status === "rechazada") {
      return "cerrada";
    }
    if (session.status !== "aceptada") return "cerrada";
    const today = formatDateISO(new Date());
    if (session.date < today) return "finalizada";
    if (session.date > today) return "esperando";
    return "disponible";
  }

  Meda.State = {
    load,
    getState,
    subscribe,
    persist,
    resetPrototype,
    updatePreferences,
    setDemoFlag,
    clearDemoFlags,
    loginAs,
    logout,
    getSubject,
    getMentor,
    getRequest,
    getSession,
    mentorsForSubject,
    mentorCountForSubject,
    getAvailableSlotsForDate,
    getOccupiedSlots,
    nextAvailableSlot,
    setDraftRequest,
    updateDraftRequest,
    createRequestFromDraft,
    cancelRequestOrSession,
    rescheduleSession,
    acceptRequest,
    rejectRequest,
    saveAvailability,
    learnerRequests,
    learnerSessions,
    mentorRequests,
    mentorSessions,
    remainingSlotsThisWeek,
    statusLabel,
    modalityLabel,
    levelLabel,
    formatDisplayDate,
    formatDateISO,
    isPastDate,
    roomStateForSession,
    DAY_NAMES,
    applyPreferencesToDom,
  };
})();
