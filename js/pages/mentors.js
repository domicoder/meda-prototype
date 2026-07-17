window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.mentors = function mentorsPage(ctx) {
  const C = Meda.Components;
  const subject = Meda.State.getSubject(ctx.params.slug);
  if (!subject) {
    return {
      title: "Materia no encontrada",
      html: C.statePanel({
        type: "error",
        title: "Materia no encontrada",
        description: "La materia solicitada no existe en el prototipo.",
        actionHtml: '<a class="btn btn--primary" href="#/materias">Volver a materias</a>',
      }),
    };
  }

  let modality = ctx.query.mod || "todas";
  let sort = ctx.query.sort || "proxima";

  const sys = C.systemStateOrNull();
  let mentors = Meda.State.mentorsForSubject(subject.id);

  if (modality !== "todas") {
    mentors = mentors.filter((m) => m.modalities.includes(modality));
  }

  mentors = mentors.slice().sort((a, b) => {
    const na = Meda.State.nextAvailableSlot(a.id);
    const nb = Meda.State.nextAvailableSlot(b.id);
    if (sort === "proxima") {
      if (!na && !nb) return 0;
      if (!na) return 1;
      if (!nb) return -1;
      return (na.date + na.slot.start).localeCompare(nb.date + nb.slot.start);
    }
    return a.code.localeCompare(b.code);
  });

  const listHtml = sys
    ? sys
    : !Meda.State.mentorsForSubject(subject.id).length
      ? C.statePanel({
          type: "empty",
          title: "Ningún mentor disponible",
          description: "Por ahora no hay mentores activos para esta materia. Prueba otra o vuelve más tarde.",
          actionHtml: '<a class="btn btn--secondary" href="#/materias">Explorar otras materias</a>',
        })
      : !mentors.length
        ? C.statePanel({
            type: "empty",
            title: "No encontramos mentores con estos filtros",
            description: "Ajusta la modalidad o limpia los filtros para ver más opciones.",
            actionHtml: '<button type="button" class="btn btn--secondary" id="clear-m-filters">Limpiar filtros</button>',
          })
        : `<div class="grid grid--2">${mentors.map((m) => C.mentorCard(m, subject.id)).join("")}</div>`;

  return {
    title: `Mentores — ${subject.name}`,
    html: `
      <div class="page page--wide">
        <header class="page__header">
          <p class="text-sm"><a href="#/materias">Materias</a> / ${C.escapeHtml(subject.name)}</p>
          <h1>Mentores de ${C.escapeHtml(subject.name)}</h1>
          <p class="page__lead">${C.escapeHtml(subject.description)}</p>
        </header>
        <div class="filters-bar" role="group" aria-label="Filtros de mentores">
          <button type="button" class="chip" data-mod="todas" aria-pressed="${modality === "todas"}">Todas</button>
          <button type="button" class="chip" data-mod="virtual" aria-pressed="${modality === "virtual"}">Virtual</button>
          <button type="button" class="chip" data-mod="presencial" aria-pressed="${modality === "presencial"}">Presencial</button>
          <label class="sr-only" for="sort-mentors">Ordenar</label>
          <select class="select" id="sort-mentors" style="width:auto;min-width:12rem">
            <option value="proxima" ${sort === "proxima" ? "selected" : ""}>Próxima disponibilidad</option>
            <option value="nombre" ${sort === "nombre" ? "selected" : ""}>Nombre</option>
          </select>
        </div>
        ${listHtml}
        ${C.demoPanelHtml()}
      </div>`,
    bind(root) {
      C.bindDemoControls(root);
      root.querySelectorAll("[data-mod]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mod = btn.getAttribute("data-mod");
          const params = new URLSearchParams();
          if (mod !== "todas") params.set("mod", mod);
          if (sort !== "proxima") params.set("sort", sort);
          const qs = params.toString();
          Meda.Router.navigate(`/materias/${subject.id}/mentores${qs ? `?${qs}` : ""}`);
        });
      });
      root.querySelector("#sort-mentors")?.addEventListener("change", (e) => {
        sort = e.target.value;
        const params = new URLSearchParams();
        if (modality !== "todas") params.set("mod", modality);
        if (sort !== "proxima") params.set("sort", sort);
        const qs = params.toString();
        Meda.Router.navigate(`/materias/${subject.id}/mentores${qs ? `?${qs}` : ""}`);
      });
      root.querySelector("#clear-m-filters")?.addEventListener("click", () => {
        Meda.Router.navigate(`/materias/${subject.id}/mentores`);
      });
    },
  };
};
