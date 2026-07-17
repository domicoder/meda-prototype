window.Meda = window.Meda || {};

(function () {
  const routes = [];

  function addRoute(pattern, handler, options) {
    routes.push({ pattern, handler, options: options || {} });
  }

  function parseHash() {
    let hash = window.location.hash || "#/acceso";
    if (!hash.startsWith("#")) hash = "#" + hash;
    let path = hash.slice(1);
    if (!path.startsWith("/")) path = "/" + path;
    const qIndex = path.indexOf("?");
    let query = {};
    if (qIndex >= 0) {
      const qs = path.slice(qIndex + 1);
      path = path.slice(0, qIndex);
      qs.split("&").forEach((pair) => {
        const [k, v] = pair.split("=");
        if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || "");
      });
    }
    return { path, query, hash };
  }

  function matchRoute(path) {
    for (const route of routes) {
      const keys = [];
      const regexStr = route.pattern
        .replace(/\//g, "\\/")
        .replace(/:([a-zA-Z]+)/g, (_, key) => {
          keys.push(key);
          return "([^/]+)";
        });
      const regex = new RegExp(`^${regexStr}$`);
      const m = path.match(regex);
      if (m) {
        const params = {};
        keys.forEach((k, i) => {
          params[k] = decodeURIComponent(m[i + 1]);
        });
        return { route, params };
      }
    }
    return null;
  }

  function navigate(to) {
    const target = to.startsWith("#") ? to : `#${to.startsWith("/") ? to : "/" + to}`;
    window.location.hash = target.slice(1);
  }

  function guard(path, options) {
    const session = Meda.State.getState().session;
    const publicPaths = ["/acceso", "/ayuda"];

    if (!session.authenticated && !publicPaths.includes(path)) {
      navigate("/acceso");
      return false;
    }

    if (session.authenticated && path === "/acceso") {
      navigate(session.role === "mentor" ? "/mentor/inicio" : "/inicio");
      return false;
    }

    if (options.role && session.authenticated && session.role !== options.role) {
      navigate(session.role === "mentor" ? "/mentor/inicio" : "/inicio");
      Meda.A11y.showToast(
        "No tienes permiso para ver esa sección con el rol actual.",
        "error"
      );
      return false;
    }

    return true;
  }

  function setTitle(title) {
    document.title = title ? `${title} — MEDA` : "MEDA — Mentorías UNICDA";
  }

  async function render() {
    const { path, query } = parseHash();
    const matched = matchRoute(path);
    const app = document.getElementById("app");

    if (!matched) {
      app.innerHTML = `
        <div class="public-layout">
          <main class="public-layout__main" id="contenido-principal">
            <div class="state-panel">
              <h1 class="state-panel__title">Página no encontrada</h1>
              <p class="state-panel__desc">La ruta solicitada no existe en el prototipo.</p>
              <a class="btn btn--primary" href="#/acceso">Ir al acceso</a>
            </div>
          </main>
        </div>`;
      setTitle("No encontrada");
      return;
    }

    if (!guard(path, matched.route.options)) return;

    const result = await matched.route.handler({
      path,
      params: matched.params,
      query,
    });

    const pageHtml = typeof result === "string" ? result : result.html;
    const layoutOpt = typeof result === "object" ? result.layout : matched.route.options.layout;
    const authenticated = Meda.State.getState().session.authenticated;

    if (layoutOpt === "public" || (!authenticated && path === "/ayuda")) {
      app.innerHTML = Meda.Components.renderPublicLayout(pageHtml, path);
    } else if (authenticated) {
      app.innerHTML = Meda.Components.renderAuthLayout(pageHtml, path);
    } else {
      app.innerHTML = Meda.Components.renderPublicLayout(pageHtml, path);
    }

    setTitle(typeof result === "object" ? result.title : matched.route.options.title);

    Meda.Components.bindDemoControls(app);
    Meda.Components.bindCounters(app);

    if (typeof result === "object" && typeof result.bind === "function") {
      result.bind(app);
    }
  }

  function refresh() {
    render();
  }

  function registerRoutes() {
    const P = Meda.Pages;
    addRoute("/acceso", P.access, { layout: "public", auth: false, title: "Acceso" });
    addRoute("/inicio", P.learnerHome, { role: "aprendiz", title: "Inicio" });
    addRoute("/materias", P.subjects, { role: "aprendiz", title: "Materias" });
    addRoute("/materias/:slug/mentores", P.mentors, { role: "aprendiz", title: "Mentores" });
    addRoute("/mentores/:id", P.mentorProfile, { role: "aprendiz", title: "Perfil del mentor" });
    addRoute("/solicitar/:id", P.requestForm, { role: "aprendiz", title: "Solicitar mentoría" });
    addRoute("/solicitud/resumen", P.requestSummary, { role: "aprendiz", title: "Resumen" });
    addRoute("/solicitud/enviada", P.requestSuccess, { role: "aprendiz", title: "Solicitud enviada" });
    addRoute("/mis-mentorias", P.learnerSessions, { role: "aprendiz", title: "Mis mentorías" });
    addRoute("/mis-mentorias/:id", P.sessionDetail, { role: "aprendiz", title: "Detalle" });
    addRoute("/mis-mentorias/:id/sala", P.virtualRoom, { role: "aprendiz", title: "Sala virtual" });
    addRoute("/mentor/inicio", P.mentorHome, { role: "mentor", title: "Inicio mentor" });
    addRoute("/mentor/solicitudes", P.mentorRequests, { role: "mentor", title: "Solicitudes" });
    addRoute("/mentor/solicitudes/:id", P.mentorRequestDetail, {
      role: "mentor",
      title: "Detalle solicitud",
    });
    addRoute("/mentor/disponibilidad", P.mentorAvailability, {
      role: "mentor",
      title: "Disponibilidad",
    });
    addRoute("/mentor/agenda", P.mentorAgenda, { role: "mentor", title: "Agenda" });
    addRoute("/perfil", P.profile, { title: "Perfil" });
    addRoute("/ayuda", P.help, { auth: false, title: "Ayuda" });
  }

  Meda.Router = {
    addRoute,
    navigate,
    render,
    refresh,
    parseHash,
    registerRoutes,
  };
})();
