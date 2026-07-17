window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.subjects = function subjectsPage(ctx) {
  const C = Meda.Components;
  const all = Meda.State.getState().subjects;
  let query = ctx.query.q || "";
  let area = ctx.query.area || "todas";
  let modality = ctx.query.mod || "todas";

  function filterSubjects() {
    return all.filter((s) => {
      const text = `${s.name} ${s.description}`.toLowerCase();
      if (query && !text.includes(query.toLowerCase())) return false;
      if (area !== "todas" && s.area !== area) return false;
      if (modality !== "todas" && !s.modalities.includes(modality)) return false;
      return true;
    });
  }

  const sys = C.systemStateOrNull();
  const filtered = filterSubjects();

  const areas = [
    { value: "todas", label: "Todas las áreas" },
    { value: "programacion", label: "Programación" },
    { value: "datos", label: "Datos" },
    { value: "matematica", label: "Matemática" },
    { value: "infraestructura", label: "Infraestructura" },
    { value: "software", label: "Software" },
  ];

  const listHtml = sys
    ? sys
    : filtered.length
      ? `<div class="grid grid--2" id="subject-grid">${filtered.map(C.subjectCard).join("")}</div>`
      : C.statePanel({
          type: "empty",
          title: "No encontramos materias",
          description: "Prueba con otro término o limpia los filtros.",
          actionHtml: '<button type="button" class="btn btn--secondary" id="clear-filters">Limpiar filtros</button>',
        });

  const html = `
    <div class="page page--wide">
      <header class="page__header">
        <h1>Explorar materias</h1>
        <p class="page__lead">Busca la materia en la que necesitas apoyo y consulta mentores disponibles.</p>
      </header>
      <form id="subject-filters" class="stack mb-6">
        <div class="field">
          <label class="field__label" for="subj-q">Buscar materia</label>
          <input class="input" id="subj-q" type="search" value="${C.escapeHtml(query)}" placeholder="Nombre o tema" />
        </div>
        <div class="filters-bar" role="group" aria-label="Filtros de materias">
          <label class="sr-only" for="subj-area">Área</label>
          <select class="select" id="subj-area" style="width:auto;min-width:10rem">
            ${areas.map((a) => `<option value="${a.value}" ${area === a.value ? "selected" : ""}>${a.label}</option>`).join("")}
          </select>
          <label class="sr-only" for="subj-mod">Modalidad</label>
          <select class="select" id="subj-mod" style="width:auto;min-width:10rem">
            <option value="todas" ${modality === "todas" ? "selected" : ""}>Todas las modalidades</option>
            <option value="virtual" ${modality === "virtual" ? "selected" : ""}>Virtual</option>
            <option value="presencial" ${modality === "presencial" ? "selected" : ""}>Presencial</option>
          </select>
          <button type="submit" class="btn btn--primary">Aplicar</button>
          <button type="button" class="btn btn--ghost" id="clear-filters-top">Limpiar</button>
        </div>
      </form>
      <p class="text-sm text-muted mb-4" id="result-count" aria-live="polite">${sys ? "" : `${filtered.length} materia${filtered.length === 1 ? "" : "s"}`}</p>
      <div id="subjects-results">${listHtml}</div>
      ${C.demoPanelHtml()}
    </div>`;

  return {
    title: "Materias",
    html,
    bind(root) {
      C.bindDemoControls(root);
      const form = root.querySelector("#subject-filters");
      const apply = () => {
        query = root.querySelector("#subj-q").value.trim();
        area = root.querySelector("#subj-area").value;
        modality = root.querySelector("#subj-mod").value;
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (area !== "todas") params.set("area", area);
        if (modality !== "todas") params.set("mod", modality);
        const qs = params.toString();
        Meda.Router.navigate(`/materias${qs ? `?${qs}` : ""}`);
      };
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        apply();
      });
      const clear = () => Meda.Router.navigate("/materias");
      root.querySelector("#clear-filters-top")?.addEventListener("click", clear);
      root.querySelector("#clear-filters")?.addEventListener("click", clear);
    },
  };
};
