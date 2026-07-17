window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.profile = function profilePage() {
    const C = Meda.Components;
    const s = Meda.State.getState();
    const p = s.preferences;
    const roleLabel = s.session.role === 'mentor' ? 'Mentor' : 'Aprendiz';

    const html = `
    <div class="page">
      <header class="page__header">
        <h1>Perfil y preferencias</h1>
        <p class="page__lead">Gestiona tu sesión de demostración y opciones de accesibilidad.</p>
      </header>

      <section class="card mb-6" aria-labelledby="info-title">
        <h2 id="info-title" class="card__title">Información de la cuenta</h2>
        <dl class="summary-list">
          <div class="summary-list__row">
            <dt class="summary-list__label">Código anónimo</dt>
            <dd class="summary-list__value">${C.escapeHtml(s.session.userCode)}</dd>
          </div>
          <div class="summary-list__row">
            <dt class="summary-list__label">Rol actual</dt>
            <dd class="summary-list__value">${roleLabel}</dd>
          </div>
          <div class="summary-list__row">
            <dt class="summary-list__label">Cuenta institucional</dt>
            <dd class="summary-list__value">${s.session.role === 'mentor' ? 'mentor.a@unicda.edu.do' : 'estudiante.a@unicda.edu.do'}</dd>
          </div>
          <div class="summary-list__row">
            <dt class="summary-list__label">Programa</dt>
            <dd class="summary-list__value">Ingeniería de Sistemas — UNICDA</dd>
          </div>
        </dl>
      </section>

      <section class="card mb-6" aria-labelledby="prefs-title">
        <h2 id="prefs-title" class="card__title mb-4">Preferencias de accesibilidad</h2>
        <div class="prefs-group">
          <div class="pref-row">
            <div>
              <div class="pref-row__label" id="label-text">Tamaño de texto</div>
              <div class="pref-row__hint">Aumenta el tamaño base de la interfaz</div>
            </div>
            <select class="select" id="pref-text" aria-labelledby="label-text" style="width:auto;min-width:9rem">
              <option value="normal" ${p.textSize === 'normal' ? 'selected' : ''}>Normal</option>
              <option value="large" ${p.textSize === 'large' ? 'selected' : ''}>Grande</option>
            </select>
          </div>
          <div class="pref-row">
            <div>
              <div class="pref-row__label" id="label-contrast">Alto contraste</div>
              <div class="pref-row__hint">Mejora el contraste de textos y bordes</div>
            </div>
            <input type="checkbox" id="pref-contrast" ${p.highContrast ? 'checked' : ''} aria-labelledby="label-contrast" />
          </div>
          <div class="pref-row">
            <div>
              <div class="pref-row__label" id="label-motion">Reducir movimiento</div>
              <div class="pref-row__hint">Minimiza animaciones y transiciones</div>
            </div>
            <input type="checkbox" id="pref-motion" ${p.reduceMotion ? 'checked' : ''} aria-labelledby="label-motion" />
          </div>
          <div class="pref-row">
            <div>
              <div class="pref-row__label" id="label-density">Densidad de interfaz</div>
              <div class="pref-row__hint">Espaciado entre elementos</div>
            </div>
            <select class="select" id="pref-density" aria-labelledby="label-density" style="width:auto;min-width:9rem">
              <option value="comfortable" ${p.density === 'comfortable' ? 'selected' : ''}>Cómoda</option>
              <option value="compact" ${p.density === 'compact' ? 'selected' : ''}>Compacta</option>
            </select>
          </div>
          <div class="pref-row">
            <div>
              <div class="pref-row__label" id="label-theme">Tema</div>
              <div class="pref-row__hint">Claro u oscuro</div>
            </div>
            <select class="select" id="pref-theme" aria-labelledby="label-theme" style="width:auto;min-width:9rem">
              <option value="light" ${p.theme === 'light' ? 'selected' : ''}>Claro</option>
              <option value="dark" ${p.theme === 'dark' ? 'selected' : ''}>Oscuro</option>
            </select>
          </div>
        </div>
      </section>

      <section class="stack mb-6">
        <button type="button" class="btn btn--secondary" id="btn-logout">Cerrar sesión</button>
        <button type="button" class="btn btn--danger" id="btn-reset">Restablecer datos del prototipo</button>
      </section>

      ${C.demoPanelHtml()}
    </div>`;

    return {
        title: 'Perfil',
        html,
        bind(root) {
            C.bindDemoControls(root);

            const savePref = (partial) => {
                Meda.State.updatePreferences(partial);
                Meda.A11y.showToast('Preferencia guardada', 'success');
            };

            root.querySelector('#pref-text').addEventListener('change', (e) => {
                savePref({ textSize: e.target.value });
            });
            root.querySelector('#pref-contrast').addEventListener(
                'change',
                (e) => {
                    savePref({ highContrast: e.target.checked });
                },
            );
            root.querySelector('#pref-motion').addEventListener(
                'change',
                (e) => {
                    savePref({ reduceMotion: e.target.checked });
                },
            );
            root.querySelector('#pref-density').addEventListener(
                'change',
                (e) => {
                    savePref({ density: e.target.value });
                },
            );
            root.querySelector('#pref-theme').addEventListener(
                'change',
                (e) => {
                    savePref({ theme: e.target.value });
                },
            );

            root.querySelector('#btn-logout').addEventListener(
                'click',
                async () => {
                    const ok = await Meda.A11y.confirmDialog({
                        title: 'Cerrar sesión',
                        body: '¿Deseas cerrar la sesión de demostración?',
                        confirmLabel: 'Cerrar sesión',
                    });
                    if (!ok) return;
                    Meda.State.logout();
                    Meda.A11y.showToast('Sesión cerrada', 'success');
                    Meda.Router.navigate('/acceso');
                },
            );

            root.querySelector('#btn-reset').addEventListener(
                'click',
                async () => {
                    const ok = await Meda.A11y.confirmDialog({
                        title: 'Restablecer datos del prototipo',
                        body: 'Se eliminará el estado guardado en este navegador y se cargarán nuevamente los datos iniciales. Esta acción no se puede deshacer.',
                        confirmLabel: 'Restablecer',
                        danger: true,
                    });
                    if (!ok) return;
                    Meda.State.resetPrototype();
                    Meda.A11y.showToast(
                        'Datos del prototipo restablecidos',
                        'success',
                    );
                    Meda.Router.navigate('/acceso');
                },
            );
        },
    };
};
