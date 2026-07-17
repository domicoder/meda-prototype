window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.mentorProfile = function mentorProfilePage(ctx) {
  const C = Meda.Components;
  const mentor = Meda.State.getMentor(ctx.params.id);
  const subjectId = ctx.query.materia || mentor?.subjects[0];
  const subject = Meda.State.getSubject(subjectId);
  const avail = Meda.State.getState().availability[ctx.params.id];
  const next = mentor ? Meda.State.nextAvailableSlot(mentor.id) : null;
  const sys = C.systemStateOrNull();

  if (!mentor) {
    return {
      title: "Mentor no encontrado",
      html: C.statePanel({
        type: "error",
        title: "Perfil no encontrado",
        description: "El mentor indicado no existe en los datos del prototipo.",
        actionHtml: '<a class="btn btn--primary" href="#/materias">Volver a materias</a>',
      }),
    };
  }

  if (sys) {
    return {
      title: mentor.code,
      html: `<div class="page"><h1>${C.escapeHtml(mentor.code)}</h1>${sys}</div>`,
      bind(root) {
        C.bindDemoControls(root);
      },
    };
  }

  const incomplete = !mentor.description || !avail?.slots?.length;
  const noAvail = avail?.paused || !next;

  const html = `
    <div class="page">
      <p class="text-sm mb-4"><a href="#/materias/${C.escapeHtml(subjectId)}/mentores">← Volver a mentores</a></p>
      <div class="profile-hero">
        ${C.avatar(mentor.initials, "lg")}
        <div class="profile-hero__info">
          <h1>${C.escapeHtml(mentor.code)}</h1>
          ${mentor.validated ? `<span class="badge badge--success">${C.icon("check")} Mentor validado</span>` : ""}
          <p class="text-muted mt-2">${C.escapeHtml(mentor.academicLevel)}</p>
        </div>
      </div>

      ${
        noAvail
          ? C.alertBox(
              "warning",
              "Sin disponibilidad",
              "Este mentor no tiene horarios libres en este momento o pausó su disponibilidad."
            )
          : ""
      }
      ${
        incomplete
          ? C.alertBox(
              "info",
              "Perfil incompleto",
              "Algunos datos del perfil están limitados en esta demostración."
            )
          : ""
      }

      <section class="section" aria-labelledby="about-title">
        <h2 id="about-title">Presentación</h2>
        <p>${C.escapeHtml(mentor.description)}</p>
      </section>

      <section class="section" aria-labelledby="mat-title">
        <h2 id="mat-title">Materias</h2>
        <div class="tag-list">
          ${mentor.subjects
            .map((id) => {
              const s = Meda.State.getSubject(id);
              return s ? `<span class="tag">${C.escapeHtml(s.name)}</span>` : "";
            })
            .join("")}
        </div>
      </section>

      <section class="section" aria-labelledby="mod-title">
        <h2 id="mod-title">Modalidades</h2>
        <p>${mentor.modalities.map(Meda.State.modalityLabel).join(" · ")}</p>
      </section>

      <section class="section" aria-labelledby="av-title">
        <h2 id="av-title">Disponibilidad</h2>
        <p>${next ? `Próximo horario: <strong>${C.escapeHtml(next.label)}</strong>` : "Sin horarios próximos."}</p>
        <p class="text-sm text-muted">Estado: ${avail?.paused ? "Disponibilidad pausada" : "Activa"}</p>
      </section>

      <section class="section" aria-labelledby="style-title">
        <h2 id="style-title">Estilo de explicación</h2>
        <p>${C.escapeHtml(mentor.teachingStyle)}</p>
      </section>

      <section class="section" aria-labelledby="exp-title">
        <h2 id="exp-title">Experiencia</h2>
        <div class="stats-row">
          <div class="stat">
            <div class="stat__value">${mentor.sessionsCompleted}</div>
            <div class="stat__label">Mentorías realizadas</div>
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="norms-title">
        <h2 id="norms-title">Normas básicas</h2>
        <ul class="stack stack--sm text-sm">
          <li>• Sé puntual y avisa con anticipación si no puedes asistir.</li>
          <li>• Prepara preguntas concretas sobre el tema.</li>
          <li>• Respeta el tiempo acordado de la sesión.</li>
        </ul>
      </section>

      <div class="sticky-cta">
        <a class="btn btn--primary btn--block" href="#/solicitar/${C.escapeHtml(mentor.id)}?materia=${C.escapeHtml(subjectId)}" ${noAvail ? 'aria-disabled="true" tabindex="-1" style="pointer-events:none;opacity:0.55"' : ""}>
          Solicitar mentoría${subject ? ` de ${C.escapeHtml(subject.name)}` : ""}
        </a>
      </div>
      ${C.demoPanelHtml()}
    </div>`;

  return {
    title: mentor.code,
    html,
    bind(root) {
      C.bindDemoControls(root);
    },
  };
};
