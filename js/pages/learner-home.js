window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.learnerHome = function learnerHome() {
  const C = Meda.Components;
  const s = Meda.State.getState();
  const sys = C.systemStateOrNull();

  const frequent = s.subjects.slice(0, 4);
  const upcoming = Meda.State.learnerSessions().filter((x) => x.status === "aceptada");
  const pending = Meda.State.learnerRequests().filter((x) => x.status === "pendiente");

  const body = sys
    ? sys
    : `
    <section class="section" aria-labelledby="search-title">
      <h2 id="search-title" class="section__title">¿En qué materia necesitas apoyo?</h2>
      <form class="search-box mt-4" id="home-search" role="search">
        <label class="sr-only" for="home-q">Buscar materia</label>
        <input class="input" id="home-q" type="search" placeholder="Ej. Programación II, Cálculo…" />
        <button class="btn btn--primary" type="submit">${C.icon("search")} Buscar</button>
      </form>
    </section>

    <section class="section" aria-labelledby="freq-title">
      <div class="section__header">
        <h2 id="freq-title" class="section__title">Materias frecuentes</h2>
        <a href="#/materias">Explorar todas</a>
      </div>
      <div class="quick-subjects">
        ${frequent
          .map(
            (sub) =>
              `<a class="chip" href="#/materias/${C.escapeHtml(sub.id)}/mentores">${C.escapeHtml(sub.name)}</a>`
          )
          .join("")}
      </div>
    </section>

    <section class="section" aria-labelledby="up-title">
      <div class="section__header">
        <h2 id="up-title" class="section__title">Próximas mentorías</h2>
        <a href="#/mis-mentorias">Ver todas</a>
      </div>
      ${
        upcoming.length
          ? `<div class="grid grid--2">${upcoming
              .slice(0, 2)
              .map((item) => C.sessionCard(item, `#/mis-mentorias/${item.id}`))
              .join("")}</div>`
          : C.statePanel({
              type: "empty",
              title: "Aún no tienes mentorías programadas",
              description: "Cuando un mentor acepte tu solicitud, aparecerá aquí.",
              actionHtml: '<a class="btn btn--primary" href="#/materias">Explorar materias</a>',
            })
      }
    </section>

    <section class="section" aria-labelledby="pend-title">
      <div class="section__header">
        <h2 id="pend-title" class="section__title">Solicitudes pendientes</h2>
      </div>
      ${
        pending.length
          ? `<div class="grid grid--2">${pending
              .map((item) => C.sessionCard(item, `#/mis-mentorias`))
              .join("")}</div>`
          : C.statePanel({
              type: "empty",
              title: "No tienes solicitudes pendientes",
              description: "Las solicitudes enviadas y aún no respondidas se mostrarán en esta sección.",
            })
      }
    </section>
    ${C.demoPanelHtml()}`;

  return {
    title: "Inicio",
    html: `
      <div class="page">
        <header class="page__header">
          <h1>Hola, ${C.escapeHtml(s.session.userCode)}</h1>
          <p class="page__lead">Encuentra un mentor disponible y solicita apoyo académico.</p>
        </header>
        ${body}
      </div>`,
    bind(root) {
      C.bindDemoControls(root);
      const form = root.querySelector("#home-search");
      if (!form) return;
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = root.querySelector("#home-q").value.trim();
        Meda.Router.navigate(`/materias${q ? `?q=${encodeURIComponent(q)}` : ""}`);
      });
    },
  };
};
