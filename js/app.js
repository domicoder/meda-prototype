window.Meda = window.Meda || {};

(function () {
  function init() {
    Meda.Pages = Meda.Pages || {};
    Meda.State.load();
    Meda.Router.registerRoutes();

    window.addEventListener("hashchange", () => Meda.Router.render());

    if (!window.location.hash || window.location.hash === "#") {
      window.location.hash = "#/acceso";
    } else {
      Meda.Router.render();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
