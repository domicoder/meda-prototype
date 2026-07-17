window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.access = function accessPage() {
  const C = Meda.Components;
  const demo = Meda.State.getState().demo;

  if (demo.loading) {
    return {
      layout: "public",
      title: "Accediendo",
      html: `
        <div class="page" aria-busy="true">
          <h1>Acceso a MEDA</h1>
          <p class="mb-4">Accediendo con cuenta institucional simulada…</p>
          <div class="skeleton skeleton--card"></div>
          <div class="skeleton skeleton--card mt-4"></div>
          ${C.demoPanelHtml()}
        </div>`,
      bind(root) {
        C.bindDemoControls(root);
      },
    };
  }

  if (demo.offline) {
    return {
      layout: "public",
      title: "Sin conexión",
      html: C.systemStateOrNull(),
      bind(root) {
        C.bindDemoControls(root);
      },
    };
  }

  if (demo.error) {
    return {
      layout: "public",
      title: "Error",
      html: `
        ${C.statePanel({
          type: "error",
          title: "No se pudo iniciar la sesión",
          description:
            "Ocurrió un error al acceder. Vuelve a intentarlo.",
          actionHtml:
            '<button type="button" class="btn btn--primary" data-demo-clear>Reintentar</button>',
        })}
        ${C.demoPanelHtml()}`,
      bind(root) {
        C.bindDemoControls(root);
      },
    };
  }

  const html = `
    <div class="access-page page page--wide">
      <section class="access-page__content" aria-labelledby="access-title">
        <div class="access-page__brand">
          <div class="access-page__logo" aria-hidden="true">M</div>
          <div>
            <strong>MEDA</strong>
            <div class="access-page__fullname">Mentorías Estudiantiles de Apoyo Académico</div>
          </div>
        </div>

        <p class="access-page__eyebrow">Acompañamiento académico entre estudiantes</p>
        <h1 class="access-page__title" id="access-title">
          El apoyo que necesitas, <span>cuando lo necesitas.</span>
        </h1>
        <p class="access-page__desc">
          Conecta con mentores estudiantiles, encuentra horarios compatibles y
          fortalece tus conocimientos con sesiones virtuales o presenciales.
        </p>

        <div class="access-page__actions">
          <button type="button" class="btn btn--primary btn--block access-page__primary" id="btn-eva-access">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/>
              <path d="M6 10v5.5c0 1.4 2.7 3 6 3s6-1.6 6-3V10"/>
            </svg>
            Acceder con cuenta institucional EVA
          </button>
          <p class="access-page__secure">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="5" y="10" width="14" height="10" rx="2"/>
              <path d="M8 10V7a4 4 0 0 1 8 0v3"/>
            </svg>
            Acceso seguro con tu cuenta institucional
          </p>
        </div>

        <ul class="benefits" aria-label="Beneficios de MEDA">
          <li class="benefits__item">
            <span class="benefits__icon" aria-hidden="true">${C.icon("check")}</span>
            <span><strong>Mentores validados</strong> por la comunidad académica</span>
          </li>
          <li class="benefits__item">
            <span class="benefits__icon" aria-hidden="true">${C.icon("check")}</span>
            <span><strong>Horarios flexibles</strong> en modalidad virtual o presencial</span>
          </li>
          <li class="benefits__item">
            <span class="benefits__icon" aria-hidden="true">${C.icon("check")}</span>
            <span><strong>Seguimiento claro</strong> de cada solicitud y mentoría</span>
          </li>
        </ul>

        <div class="access-page__support">
          <span>¿Necesitas orientación?</span>
          <a href="#/ayuda">Consulta el centro de ayuda <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <aside class="access-page__visual" aria-label="Así funciona MEDA">
        <div class="access-visual__glow" aria-hidden="true"></div>
        <div class="access-visual__heading">
          <span class="access-visual__kicker">Tu próxima mentoría</span>
          <strong>Aprende acompañado</strong>
        </div>

        <div class="access-visual__connection" aria-hidden="true">
          <article class="access-person access-person--learner">
            <span class="access-person__avatar">EA</span>
            <span>
              <strong>Estudiante A</strong>
              <small>Aprendiz</small>
            </span>
          </article>
          <span class="access-visual__line">
            <span></span>
          </span>
          <article class="access-person access-person--mentor">
            <span class="access-person__avatar">MA</span>
            <span>
              <strong>Mentor A</strong>
              <small>Mentor validado</small>
            </span>
          </article>
        </div>

        <article class="access-session-card">
          <div class="access-session-card__top">
            <span class="access-session-card__icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 3v3M16 3v3M4 9h16"/>
                <rect x="3" y="5" width="18" height="16" rx="3"/>
              </svg>
            </span>
            <span>
              <small>Próxima sesión</small>
              <strong>Programación II</strong>
            </span>
            <span class="access-session-card__status">Confirmada</span>
          </div>
          <div class="access-session-card__details">
            <span>Hoy, 4:00 p. m.</span>
            <span>45 minutos</span>
            <span>Virtual</span>
          </div>
        </article>

        <div class="access-visual__stats" aria-hidden="true">
          <div><strong>8</strong><span>Materias</span></div>
          <div><strong>6</strong><span>Mentores</span></div>
          <div><strong>2</strong><span>Modalidades</span></div>
        </div>
      </aside>
    </div>`;

  return {
    layout: "public",
    title: "Acceso",
    html,
    bind(root) {
      C.bindDemoControls(root);
      const btn = root.querySelector("#btn-eva-access");
      if (!btn) return;

      btn.addEventListener("click", () => {
        if (demo.loading) return;
        btn.disabled = true;
        btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Accediendo…`;
        Meda.A11y.announce("Accediendo con cuenta institucional");

        window.setTimeout(() => {
          btn.disabled = false;
          btn.textContent = "Acceder con cuenta institucional EVA";
          Meda.A11y.openModal({
            title: "Elige un rol",
            body: `
              <p id="modal-desc" class="mb-4">
                Selecciona cómo deseas explorar la plataforma.
              </p>
              <div class="choice-group">
                <label class="choice">
                  <input type="radio" name="demo-role" value="aprendiz" checked />
                  <span class="choice__body">
                    <span class="choice__title">Entrar como aprendiz</span>
                    <span class="choice__desc">Buscar materias, mentores y solicitar mentorías</span>
                  </span>
                </label>
                <label class="choice">
                  <input type="radio" name="demo-role" value="mentor" />
                  <span class="choice__body">
                    <span class="choice__title">Entrar como mentor</span>
                    <span class="choice__desc">Gestionar solicitudes, agenda y disponibilidad</span>
                  </span>
                </label>
              </div>`,
            footer: `
              <button type="button" class="btn btn--ghost" data-modal-close>Cancelar</button>
              <button type="button" class="btn btn--primary" id="confirm-role">Continuar</button>`,
            describedBy: "modal-desc",
            onMount(dialog, close) {
              dialog.querySelector("#confirm-role").addEventListener("click", () => {
                const role = dialog.querySelector('input[name="demo-role"]:checked')?.value || "aprendiz";
                Meda.State.loginAs(role);
                close();
                Meda.A11y.showToast(
                  role === "mentor"
                    ? "Sesión de demostración iniciada como Mentor A"
                    : "Sesión de demostración iniciada como Estudiante A",
                  "success"
                );
                Meda.Router.navigate(role === "mentor" ? "/mentor/inicio" : "/inicio");
              });
            },
          });
        }, demo.loading ? 1200 : 600);
      });
    },
  };
};
